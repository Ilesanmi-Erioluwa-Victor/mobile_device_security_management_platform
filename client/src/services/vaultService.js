import api from './api';

export const uploadAndEncrypt = (formData) =>
  api.post('/vault/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const listMyFiles = () => api.get('/vault');

export const downloadAndDecrypt = (id) =>
  api.get(`/vault/${id}/download`, { responseType: 'blob' });

export const deleteFile = (id) => api.delete(`/vault/${id}`);
