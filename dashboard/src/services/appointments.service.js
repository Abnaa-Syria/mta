import api from './api';

const AppointmentsService = {
  list: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  remove: (id) => api.delete(`/appointments/${id}`),
  today: () => api.get('/appointments/today'),
  upcoming: () => api.get('/appointments/upcoming'),
  summary: () => api.get('/appointments/summary'),
};

export default AppointmentsService;

