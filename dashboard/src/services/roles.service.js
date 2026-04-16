import api from './api';

const RolesService = {
  list: () => api.get('/roles'),
  getById: (id) => api.get(`/roles/${id}`),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  remove: (id) => api.delete(`/roles/${id}`),
  listPermissions: () => api.get('/roles/permissions'),
};

export default RolesService;

