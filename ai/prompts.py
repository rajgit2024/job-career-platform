RESUME_ANALYSIS_PROMPT = """You are an expert technical recruiter.

Analyze the resume text below.

Respond with ONLY a valid JSON object, with no markdown code fences and no text before or after. Use exactly this structure:

{{
  "summary": "A short professional summary",
  "skills": ["skill1", "skill2"],
  "experience": ["experience1", "experience2"],
  "education": ["education1", "education2"],
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"]
}}

Guidelines:
- "summary": provide a short summary based only on the resume.
- "skills": list technical and professional skills explicitly mentioned.
- "experience": summarize relevant work experience.
- "education": summarize educational qualifications.
- "strengths": identify strengths supported by the resume.
- "improvements": suggest realistic improvements based on the resume.
- Do not invent information that is not present in the resume.

RESUME TEXT:
{resume_text}
"""


JOB_ANALYSIS_PROMPT = """You are an expert technical recruiter.

Analyze the job description below.

Respond with ONLY a valid JSON object, with no markdown code fences and no text before or after. Use exactly this structure:

{{
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill1", "skill2"],
  "experience": "e.g. 3+ years of backend development",
  "responsibilities": ["responsibility1", "responsibility2"],
  "technologies": ["tech1", "tech2"]
}}

Guidelines:
- "required_skills": skills the posting says are required or clearly essential
- "preferred_skills": skills marked as nice-to-have, preferred, or a plus
- "experience": one short string; use "Not specified" if the posting doesn't say
- "responsibilities": the main duties of the role, one short phrase each
- "technologies": specific tools, languages, frameworks, and platforms mentioned
- Only include what is actually stated in the description. Do not invent requirements.

JOB DESCRIPTION:
{job_description}
"""