import api from './api';

const UsersService = {
  list: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`),
  toggleStatus: (id, status) => api.patch(`/users/${id}/status`, { status }),
};

export default UsersService;

