import api from './api';

export const getMyAlerts = (params) => api.get('/alerts', { params });
export const markAsRead = (id) => api.patch(`/alerts/${id}/read`);
export const getActivityLog = (params) => api.get('/activity', { params });
