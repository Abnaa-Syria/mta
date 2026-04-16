import api from './api';

const SettingsService = {
  getAll: () => api.get('/settings'),
  getByKey: (key) => api.get(`/settings/${key}`),
  update: (key, value) => api.put(`/settings/${key}`, { value }),
  updateBulk: (settings) => api.put('/settings', { settings }),
};

export default SettingsService;

