import api from './api';

export const getIndexStatus = () => api.get('/rag/index/');

export const reindex = () => api.post('/rag/index/');

export const searchKnowledge = (q) => api.get('/rag/search/', { params: { q } });

export const askQuestion = (question) => api.post('/rag/ask/', { question });