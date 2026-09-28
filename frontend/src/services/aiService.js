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