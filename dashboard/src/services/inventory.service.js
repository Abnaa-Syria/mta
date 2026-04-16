import api from './api';

const InventoryService = {
  // Categories
  listCategories: () => api.get('/inventory/categories'),
  getCategoryById: (id) => api.get(`/inventory/categories/${id}`),
  createCategory: (data) => api.post('/inventory/categories', data),
  updateCategory: (id, data) => api.put(`/inventory/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/inventory/categories/${id}`),
  // Items
  listItems: (params) => api.get('/inventory/items', { params }),
  getItemById: (id) => api.get(`/inventory/items/${id}`),
  createItem: (data) => api.post('/inventory/items', data),
  updateItem: (id, data) => api.put(`/inventory/items/${id}`, data),
  deleteItem: (id) => api.delete(`/inventory/items/${id}`),
  summary: () => api.get('/inventory/summary'),
};

export default InventoryService;

