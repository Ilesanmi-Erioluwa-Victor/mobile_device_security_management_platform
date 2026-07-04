import api from './api';

export const registerDevice = (data) => api.post('/devices', data);
export const getMyDevices = () => api.get('/devices/my-devices');
export const getAllDevices = (params) => api.get('/devices', { params });
export const updateDeviceStatus = (id, status) => api.patch(`/devices/${id}/status`, { status });
export const deleteDevice = (id) => api.delete(`/devices/${id}`);
export const pingDevice = (id) => api.post(`/devices/${id}/ping`);
