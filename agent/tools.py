from ai.models import JobAnalysis, JobMatch, ResumeAnalysis
from jobs.models import Job
from rag.services import MIN_SIMILARITY, TOP_K, search_chunks
from collections import Counter

def _to_int(value):
    """The model sometimes sends numbers as floats (5.0). Return an int, or None if invalid."""
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def build_tools(user):
    """
    Create the tool functions for ONE user. The user is captured here, on the server,
    so the model can never choose whose data a tool reads.
    The model sees each function's name, parameters and docstring, so write them for the model.
    """

    def list_my_jobs() -> list:
        """List the user's saved jobs (most recent 20) with job_id, company, position, status, and whether the job description has been analyzed. Call this first to find a job's id."""
        jobs = Job.objects.filter(user=user).select_related("analysis").order_by("-created_at")[:20]
        return [
            {
                "job_id": j.id,
                "company": j.company,
                "position": j.position,
                "status": j.status,
                "analyzed": getattr(j, "analysis", None) is not None,
            }
            for j in jobs
        ]

    def get_job_requirements(job_id: int) -> dict:
        """Get the analyzed requirements of one saved job: required skills, preferred skills, experience, responsibilities and technologies. Needs a job_id from list_my_jobs."""
        job_id = _to_int(job_id)
        if job_id is None:
            return {"error": "job_id must be a whole number."}
        analysis = JobAnalysis.objects.filter(job__id=job_id, job__user=user).first()
        if analysis is None:
            return {"error": "No analysis for this job. It may not exist, or its description has not been analyzed yet."}
        return analysis.result

    def get_resume_skills() -> list:
        """Get the skills found in each of the user's analyzed resumes. Returns a list of resume_id, resume file name and skills."""
        analyses = ResumeAnalysis.objects.filter(resume__user=user).select_related("resume")
        return [
            {
                "resume_id": a.resume_id,
                "resume": a.resume.original_filename,
                "skills": a.result.get("skills", []),
            }
            for a in analyses
        ]

    def get_saved_match(resume_id: int, job_id: int) -> dict:
        """Get the stored comparison between one resume and one job: score (0-100), matched and missing required and preferred skills, and a recommendation. Returns an error if no comparison has been run yet."""
        resume_id, job_id = _to_int(resume_id), _to_int(job_id)
        if resume_id is None or job_id is None:
            return {"error": "resume_id and job_id must be whole numbers."}
        match = JobMatch.objects.filter(
            resume__id=resume_id, job__id=job_id,
            resume__user=user, job__user=user,
        ).first()
        if match is None:
            return {"error": "No stored comparison for this resume and job. The user can run one on the job's Match page."}
        return {"score": match.score, **match.result}

    def search_my_documents(query: str) -> list:
        """Search the user's resumes and saved job descriptions by meaning. Returns the most relevant passages with their source and similarity. Use it for questions about projects, experience, or what a document says."""
        chunks = search_chunks(user, str(query), limit=TOP_K)
        return [
            {
                "source": c.document.title,
                "type": c.document.source_type,
                "text": c.text,
                "similarity": round(1 - c.distance, 3),
            }
            for c in chunks
            if 1 - c.distance >= MIN_SIMILARITY
        ]
    
    def top_skills_across_jobs() -> dict:
        """Count which required and preferred skills appear most often across ALL of the user's analyzed saved jobs. Counts are computed by code and are exact. Use this for questions about which skills or technologies are most in demand in the saved jobs."""
        required, preferred, display = Counter(), Counter(), {}
        total = 0

        for analysis in JobAnalysis.objects.filter(job__user=user):
            total += 1
            for field, counter in (("required_skills", required), ("preferred_skills", preferred)):
                seen = set()  # count each skill once per job
                for skill in analysis.result.get(field, []):
                    if not isinstance(skill, str):
                        continue
                    key = skill.strip().lower()
                    if not key or key in seen:
                        continue
                    seen.add(key)
                    display.setdefault(key, skill.strip())
                    counter[key] += 1

        def top(counter):
            return [{"skill": display[k], "jobs": n} for k, n in counter.most_common(15)]

        return {"analyzed_jobs": total, "required": top(required), "preferred": top(preferred)}

    return [
        list_my_jobs,
        get_job_requirements,
        get_resume_skills,
        get_saved_match,
        search_my_documents,
        top_skills_across_jobs
    ]