import axios from './axios';

export const expenseAPI = {
  getAll: (params) => axios.get('/expenses', { params }),
  create: (data) => axios.post('/expenses', data),
};