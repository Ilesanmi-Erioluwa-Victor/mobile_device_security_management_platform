import api from './api';

export const addPermission = (data) => api.post('/permissions', data);
export const getPermissionsByDevice = (deviceId) => api.get(`/permissions/device/${deviceId}`);
export const updatePermission = (id, data) => api.patch(`/permissions/${id}`, data);
export const deletePermission = (id) => api.delete(`/permissions/${id}`);
