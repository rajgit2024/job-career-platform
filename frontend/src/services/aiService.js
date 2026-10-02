import api from './api';

export const analyzeResume = (resumeId) => {
  return api.post(`/ai/resumes/${resumeId}/analysis/`);
};

export const getResumeAnalysis = (resumeId) => {
  return api.get(`/ai/resumes/${resumeId}/analysis/`);
};

export const analyzeJob = (jobId) => {
  return api.post(`/ai/jobs/${jobId}/analysis/`);
};

export const matchResumeToJob = (resumeId, jobId) => {
  return api.post('/ai/matches/', { resume_id: resumeId, job_id: jobId });
};

export const getJobMatches = (jobId) => {
  return api.get('/ai/matches/', { params: { job: jobId } });
};