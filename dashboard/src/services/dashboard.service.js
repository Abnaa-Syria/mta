import api from './api';

const DashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
};

export default DashboardService;

