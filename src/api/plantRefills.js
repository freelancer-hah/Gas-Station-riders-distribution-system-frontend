import axios from './axios';

export const refillAPI = {
  getAll: () => axios.get('/plant-refills'),
  getById: (id) => axios.get(`/plant-refills/${id}`),
  create: (data) => axios.post('/plant-refills', data),
  update: (id, data) => axios.put(`/plant-refills/${id}`, data),
  delete: (id) => axios.delete(`/plant-refills/${id}`),
  getSummary: (params) => axios.get('/plant-refills/summary', { params }),
};