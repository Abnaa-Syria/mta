import api from './api';

const VehiclesService = {
  list: (params) => api.get('/vehicles', { params }),
  getById: (id) => api.get(`/vehicles/${id}`),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  remove: (id) => api.delete(`/vehicles/${id}`),
  expiryAlerts: (days) => api.get('/vehicles/expiry-alerts', { params: { days } }),
};

export default VehiclesService;

