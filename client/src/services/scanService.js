import api from './api';

export const scanFile = (formData) =>
  api.post('/scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getScanHistory = (deviceId) => api.get(`/scan/history/${deviceId}`);
