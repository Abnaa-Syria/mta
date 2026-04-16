import api from './api';

const FinanceService = {
  list: (params) => api.get('/finance', { params }),
  getById: (id) => api.get(`/finance/${id}`),
  create: (data) => api.post('/finance', data),
  update: (id, data) => api.put(`/finance/${id}`, data),
  remove: (id) => api.delete(`/finance/${id}`),
  summary: () => api.get('/finance/summary'),
};

export default FinanceService;

