import api from './api';

export const getResumes = () => api.get('/resumes/');

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/resumes/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteResume = (id) => api.delete(`/resumes/${id}/`);