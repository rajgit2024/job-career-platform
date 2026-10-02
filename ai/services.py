import json
import logging
from django.conf import settings
from google import genai
from .prompts import RESUME_ANALYSIS_PROMPT, JOB_ANALYSIS_PROMPT, MATCH_PROMPT

logger = logging.getLogger(__name__)

MODEL_NAME = "gemini-3.1-flash-lite"


class AIServiceError(Exception):
    """Raised when the AI analysis cannot be completed."""
    pass


def _generate_json(prompt):
    """Send a prompt to Gemini and return the parsed JSON response."""
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("AI service is not configured.")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    try:
        response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
        raw_text = response.text.strip()
    except Exception as exc:
        logger.error("Gemini API call failed: %s: %s", type(exc).__name__, exc)
        raise AIServiceError("Could not reach the AI service. Please try again shortly.")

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