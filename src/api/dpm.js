import api from './axios';

export const authApi = {
  login: (username, password) => api.post('/auth/signin', { username, password }),
  attempt: () => api.get('/auth/attempt'),
  logout: () => api.post('/auth/signout'),
};

export const dpmApi = {
  getBatches: () => api.get('/dpm/batches'),
  getBatchDetail: (id) => api.get(`/dpm/batch/${id}`),
  updateBatch: (id, data) => api.put(`/dpm/batch/${id}`, data),

  getSummary: () => api.get('/dpm/summary'),
  getCCPB: () => api.get('/dpm/ccpb'),
  getTFPB: () => api.get('/dpm/tfpb'),
  getOverview: () => api.get('/dpm/overview'),
  getDashboard: () => api.get('/dpm/dashboard'),

  recordPayment: (data) => api.post('/dpm/payment', data),
  updatePayment: (id, data) => api.put(`/dpm/payment/${id}`, data),
  deletePayment: (id) => api.delete(`/dpm/payment/${id}`),

  getCashLedger: () => api.get('/dpm/cash_ledger'),
  getSetting: (key) => api.get(`/dpm/setting/${key}`),
  updateSetting: (key, value) => api.put(`/dpm/setting/${key}`, { value }),

  updateLotLocation: (id, location) => api.put(`/dpm/lot/${id}/location`, { unsold_location: location }),

  getAvailableBatches: () => api.get('/dpm/available_batches'),
  trackBatch: (importBatchId) => api.post('/dpm/track', { import_batch_id: importBatchId }),
  untrackBatch: (importBatchId) => api.delete(`/dpm/track/${importBatchId}`),
  getItemsFlat: () => api.get('/dpm/items_flat'),
  getItemInvoices: (itemId) => api.get(`/dpm/item/${itemId}/invoices`),
  getBatchSalesItems: (batchId) => api.get(`/dpm/batch/${batchId}/sales_items`),
};
