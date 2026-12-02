import hashlib
import logging

from django.conf import settings
from django.db import transaction
from google import genai
from google.genai import types
from pgvector.django import CosineDistance

from ai.services import AIServiceError, call_with_retries, friendly_error
from .models import DocumentChunk, KnowledgeDocument, EMBEDDING_DIMS
from .utils import chunk_text

logger = logging.getLogger(__name__)

EMBEDDING_MODEL = "gemini-embedding-001"
TOP_K = 5
MIN_SIMILARITY = 0.5


def embed_text(text, task_type):
    """
    Turn text into a list of EMBEDDING_DIMS floats.
    task_type: "RETRIEVAL_DOCUMENT" for stored chunks, "RETRIEVAL_QUERY" for questions.
    """
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("AI service is not configured.")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    try:
        response = call_with_retries(
            lambda: client.models.embed_content(
                model=EMBEDDING_MODEL,
                contents=text,
                config=types.EmbedContentConfig(
                    task_type=task_type,
                    output_dimensionality=EMBEDDING_DIMS,
                ),
            )
        )
        values = response.embeddings[0].values
    except Exception as exc:
        logger.error("Gemini embedding call failed: %s: %s", type(exc).__name__, exc)
        raise AIServiceError(friendly_error(exc))

    if len(values) != EMBEDDING_DIMS:
        logger.error("Embedding length %s, expected %s", len(values), EMBEDDING_DIMS)
        raise AIServiceError("The embedding service returned an unexpected result.")
    return values


def index_document(user, source_type, title, content, resume=None, job=None):
    """
    Create or refresh one document and its chunks.
    Returns "indexed", "unchanged" or "skipped_no_text".
    """
    content_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()
    lookup = {"user": user, "resume": resume} if resume else {"user": user, "job": job}
    doc = KnowledgeDocument.objects.filter(**lookup).first()

    if doc and doc.content_hash == content_hash:
        return "unchanged"

    chunks = chunk_text(content)
    if not chunks:
        return "skipped_no_text"

    # Slow, can-fail API calls happen BEFORE we touch the database,
    # so a failure never leaves a half-written document.
    vectors = [embed_text(chunk, "RETRIEVAL_DOCUMENT") for chunk in chunks]

    with transaction.atomic():
        if doc is None:
            doc = KnowledgeDocument.objects.create(
                user=user, source_type=source_type, title=title,
                content_hash=content_hash, resume=resume, job=job,
            )
        else:
            doc.title = title
            doc.content_hash = content_hash
            doc.save()
            doc.chunks.all().delete()

        DocumentChunk.objects.bulk_create([
            DocumentChunk(user=user, document=doc, chunk_index=i, text=chunk, embedding=vector)
            for i, (chunk, vector) in enumerate(zip(chunks, vectors))
        ])
    return "indexed"


def search_chunks(user, query, limit=5):
    """Return the user's chunks closest in meaning to the query, best first."""
    query_vector = embed_text(query, "RETRIEVAL_QUERY")
    return list(
        DocumentChunk.objects
        .filter(user=user)  # authorization: ONLY this user's chunks are candidates
        .annotate(distance=CosineDistance("embedding", query_vector))
        .select_related("document")
        .order_by("distance")[:limit]
    )