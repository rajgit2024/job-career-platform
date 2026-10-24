import api from './api';

export const askAgent = (question) => api.post('/agent/ask/', { question });