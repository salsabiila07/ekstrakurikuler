import { apiRequest } from './apiClient.js';

export const registrationService = {
  getMine() {
    return apiRequest('/registrations/mine');
  },

  getAll(status = 'all') {
    const query = status === 'all' ? '' : `?status=${encodeURIComponent(status)}`;
    return apiRequest(`/registrations${query}`);
  },

  getCoachParticipants() {
    return apiRequest('/registrations/coach');
  },

  create(extracurricularId, { studentName, studentClass }) {
    return apiRequest('/registrations', { method: 'POST', body: JSON.stringify({ extracurricularId, studentName, studentClass }) });
  },

  updateStatus(id, status) {
    return apiRequest(`/registrations/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
};
