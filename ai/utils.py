from pypdf import PdfReader


def extract_text_from_pdf(pdf_file):
    """Extract plain text from a PDF file or file-like object."""
    reader = PdfReader(pdf_file)

    text_parts = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)

    return "\n".join(text_parts).strip()


REQUIRED_WEIGHT = 70
PREFERRED_WEIGHT = 30


def reconcile_matches(jd_skills, llm_matched):
    """
    Sort every job skill into exactly one bucket: matched or missing.
    Uses the job's own spelling, and ignores anything the LLM returned
    that isn't actually in the job's skill list.
    """
    llm_keys = {s.strip().lower() for s in llm_matched if isinstance(s, str)}
    matched = [s for s in jd_skills if s.strip().lower() in llm_keys]
    missing = [s for s in jd_skills if s.strip().lower() not in llm_keys]
    return matched, missing


def compute_score(matched_req, total_req, matched_pref, total_pref):
    """Weighted skill coverage, 0-100. Returns None if there is nothing to score."""
    if total_req == 0 and total_pref == 0:
        return None
    if total_pref == 0:
        raw = 100 * matched_req / total_req
    elif total_req == 0:
        raw = 100 * matched_pref / total_pref
    else:
        raw = (REQUIRED_WEIGHT * matched_req / total_req
               + PREFERRED_WEIGHT * matched_pref / total_pref)
    return int(raw + 0.5)  # round half up


def extract_text_from_resume(resume):
    """
    Read a resume PDF through Django's configured storage.
    Works with local storage and Backblaze B2.
    """
    with resume.file.open("rb") as pdf_file:
        return extract_text_from_pdf(pdf_file)
