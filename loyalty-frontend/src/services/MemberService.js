import api from '../api/axiosInstance';

export const MemberService = {
  enrol: (data) => api.post('/api/v1/members', data),
  getAll: () => api.get('/api/v1/members'),
  getById: (id) => api.get(`/api/v1/members/${id}`),
  getBalance: (id) => api.get(`/api/v1/members/${id}/balance`),
  getLedger: (id) => api.get(`/api/v1/members/${id}/ledger`),
  getTier: (id) => api.get(`/api/v1/members/${id}/tier`),
  update: (id, data) => api.patch(`/api/v1/members/${id}`, data),
  manualAdjust: (id, data) => api.put(`/api/v1/members/${id}/adjust`, data),
  fastTrackTier: (id, data) => api.put(`/api/v1/members/${id}/tier/fast-track`, data),
  delete: (id) => api.delete(`/api/v1/members/${id}`),
};
