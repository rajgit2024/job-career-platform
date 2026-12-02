import json
import logging
import os
import time

from django.conf import settings
from google import genai

from .prompts import (
    RESUME_ANALYSIS_PROMPT, JOB_ANALYSIS_PROMPT, MATCH_PROMPT, RAG_ANSWER_PROMPT,
)

logger = logging.getLogger(__name__)

MODEL_NAME = "gemini-3.1-flash-lite"
# Optional comma-separated list, e.g. GEMINI_FALLBACK_MODELS=gemini-3.5-flash-lite
FALLBACK_MODELS = [m.strip() for m in os.environ.get("GEMINI_FALLBACK_MODELS", "").split(",") if m.strip()]

RETRY_DELAYS = (1, 2)  # seconds to wait between attempts on the same model
TRANSIENT_CODES = {429, 500, 502, 503, 504}


class AIServiceError(Exception):
    """Raised when the AI analysis cannot be completed."""
    pass


def _is_transient(exc):
    """True for 'busy / rate limited' errors that are worth retrying."""
    return getattr(exc, "code", None) in TRANSIENT_CODES


def friendly_error(exc):
    if _is_transient(exc):
        return "The AI service is busy right now. Please try again in a minute."
    return "Could not reach the AI service. Please try again shortly."


def call_with_retries(fn):
    """Run fn(), retrying briefly while Google reports overload (503) or a rate limit (429)."""
    for attempt in range(len(RETRY_DELAYS) + 1):
        try:
            return fn()
        except Exception as exc:
            if not _is_transient(exc) or attempt == len(RETRY_DELAYS):
                raise
            logger.warning("Gemini busy (%s), retrying in %ss", type(exc).__name__, RETRY_DELAYS[attempt])
            time.sleep(RETRY_DELAYS[attempt])


def generate_content_resilient(client, contents, config=None, models=None):
    """
    Call Gemini with brief retries; if the model stays overloaded, try the fallback models.
    Returns (response, model_used).
    """
    models = models or [MODEL_NAME, *FALLBACK_MODELS]
    last_exc = None
    for index, model in enumerate(models):
        try:
            response = call_with_retries(
                lambda model=model: client.models.generate_content(
                    model=model, contents=contents, config=config
                )
            )
            return response, model
        except Exception as exc:
            last_exc = exc
            if index == 0 and not _is_transient(exc):
                raise  # a real error (bad key, bad request): don't hide it behind a fallback
            logger.warning("Gemini model %s failed (%s), trying the next model", model, type(exc).__name__)
    raise last_exc


def _generate_text(prompt):
    """Send a prompt to Gemini and return the reply text."""
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("AI service is not configured.")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    try:
        response, _ = generate_content_resilient(client, prompt)
        text = (response.text or "").strip()
    except Exception as exc:
        logger.error("Gemini API call failed: %s: %s", type(exc).__name__, exc)
        raise AIServiceError(friendly_error(exc))

    if not text:
        logger.error("Gemini returned an empty response")
        raise AIServiceError("The AI returned an empty response. Please try again.")
    return text


def _generate_json(prompt):
    """Send a prompt to Gemini and return the parsed JSON response."""
    raw_text = _generate_text(prompt)

    # Models sometimes wrap JSON in markdown fences despite instructions
    if raw_text.startswith("```"):
        raw_text = raw_text.strip("`")
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]
        raw_text = raw_text.strip()

    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        logger.error("Gemini returned non-JSON output: %s", raw_text[:500])
        raise AIServiceError("The AI returned an unexpected response. Please try again.")


def analyze_resume_text(resume_text):
    return _generate_json(RESUME_ANALYSIS_PROMPT.format(resume_text=resume_text))


def analyze_job_description(job_description):
    return _generate_json(JOB_ANALYSIS_PROMPT.format(job_description=job_description))


def match_skills(resume_skills, required_skills, preferred_skills):
    prompt = MATCH_PROMPT.format(
        resume_skills=json.dumps(resume_skills),
        required_skills=json.dumps(required_skills),
        preferred_skills=json.dumps(preferred_skills),
    )
    data = _generate_json(prompt)
    if not isinstance(data, dict):
        raise AIServiceError("The AI returned an unexpected response. Please try again.")
    return data


def answer_from_sources(question, sources):
    """
    sources: list of dicts with 'title', 'source_type', 'text'.
    Returns the model's answer as plain text, with [n] citations.
    """
    blocks = [
        f"[{i}] ({s['source_type']}: {s['title']})\n{s['text']}"
        for i, s in enumerate(sources, start=1)
    ]
    prompt = RAG_ANSWER_PROMPT.format(question=question, sources="\n\n".join(blocks))
    return _generate_text(prompt)