import api from '../api/axiosInstance';

export const PointsService = {
  issueEarn: (data) => api.post('/api/v1/earn', data),
};

export const RedemptionService = {
  redeem: (data) => api.post('/api/v1/redemptions', data),
  getMemberRedemptions: (memberId) => api.get(`/api/v1/redemptions/member/${memberId}`),
};

export const CatalogueService = {
  browse: () => api.get('/api/v1/catalogue'),
  addItem: (data) => api.post('/api/v1/catalogue', data),
};

export const ChallengeService = {
  getActive: () => api.get('/api/v1/challenges'),
};

export const CoalitionService = {
  earn: (data) => api.post('/api/v1/coalition/earn', data),
  redeem: (data) => api.post('/api/v1/coalition/redeem', data),
};

export const TdsService = {
  getByMember: (memberId) => api.get(`/api/v1/tds/${memberId}`),
};

export const TierService = {
  getTiersByProgramme: (programmeId) => api.get(`/api/v1/tiers/programme/${programmeId}`),
};

export const AnalyticsService = {
  getRoi: () => api.get('/api/v1/analytics/roi'),
  getTierDistribution: () => api.get('/api/v1/analytics/tier'),
};
