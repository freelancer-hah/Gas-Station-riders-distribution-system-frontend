import axios from './axios';

export const supplierAPI = {
  getAll: () => axios.get('/suppliers'),
  getById: (id) => axios.get(`/suppliers/${id}`),
  create: (data) => axios.post('/suppliers', data),
  update: (id, data) => axios.put(`/suppliers/${id}`, data),
  getLedger: (id) => axios.get(`/suppliers/${id}/ledger`),
};