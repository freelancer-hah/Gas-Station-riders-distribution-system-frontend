import axios from './axios';

export const paymentAPI = {
  getAll: (params) => axios.get('/payments', { params }),
  createCustomerPayment: (data) => axios.post('/payments/customer', data),
  createSupplierPayment: (data) => axios.post('/payments/supplier', data),
};