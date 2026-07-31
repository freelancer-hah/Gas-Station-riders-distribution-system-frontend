import axios from './axios';

export const customerAPI = {
  getAll: () => axios.get('/customers'),
  getById: (id) => axios.get(`/customers/${id}`),
  create: (data) => axios.post('/customers', data),
  update: (id, data) => axios.put(`/customers/${id}`, data),
  getLedger: (id) => axios.get(`/customers/${id}/ledger`),
};