import api from './api';

export const getDeviceStats = () => api.get('/analytics/devices');
export const getAlertStats = () => api.get('/analytics/alerts');
export const getScanStats = () => api.get('/analytics/scans');
export const getTopRiskyApps = () => api.get('/analytics/risky-apps');
