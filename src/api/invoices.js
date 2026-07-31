import axios from './axios';

export const invoiceAPI = {
  getAll: () => axios.get('/invoices'),
  getById: (id) => axios.get(`/invoices/${id}`),
  create: (data) => axios.post('/invoices', data),
};