RESUME_ANALYSIS_PROMPT = """
You are a professional resume reviewer.

Analyze the resume text below and return your analysis.

Respond with ONLY a valid JSON object — no markdown code fences, no explanation before or after. Use exactly this structure:

{{
  "skills": ["skill1", "skill2"],
  "strengths": ["strength1", "strength2"],
  "missing_skills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2"]
}}

Guidelines:
- "skills": technical and professional skills actually present in the resume
- "strengths": what this candidate does well, based on evidence in the resume
- "missing_skills": commonly expected skills for this candidate's apparent target role that are absent
- "suggestions": specific, actionable improvements to the resume itself
- Keep each list between 3 and 8 items.

RESUME TEXT:
{resume_text}
"""