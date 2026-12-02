import api from '../api/axiosInstance';

export const ProgrammeService = {
  create: (data) => api.post('/api/v1/programmes', data),
  getAll: () => api.get('/api/v1/programmes'),
  getById: (id) => api.get(`/api/v1/programmes/${id}`),
};
