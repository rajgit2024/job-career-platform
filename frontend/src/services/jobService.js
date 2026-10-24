import api from './api';

export const getJobs = (params = {}) => api.get('/jobs/', { params });
export const getJobStats = () => api.get('/jobs/stats/');
export const getJob = (id) => api.get(`/jobs/${id}/`);
export const createJob = (data) => api.post('/jobs/', data);
export const updateJob = (id, data) => api.patch(`/jobs/${id}/`, data);
export const deleteJob = (id) => api.delete(`/jobs/${id}/`);