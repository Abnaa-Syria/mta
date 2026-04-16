import api from './api';

const EmployeesService = {
  list: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  remove: (id) => api.delete(`/employees/${id}`),
  expiryAlerts: (days) => api.get('/employees/expiry-alerts', { params: { days } }),
};

export default EmployeesService;

