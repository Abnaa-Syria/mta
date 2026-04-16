import api from './api';

const AuditLogsService = {
  list: (params) => api.get('/audit-logs', { params }),
};

export default AuditLogsService;

