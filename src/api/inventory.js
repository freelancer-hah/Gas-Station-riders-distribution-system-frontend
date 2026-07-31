import axios from './axios';

export const inventoryAPI = {
  getAll: () => axios.get('/inventory'),
  create: (data) => axios.post('/inventory', data),
  update: (id, data) => axios.put(`/inventory/${id}`, data),
  getLowStock: () => axios.get('/inventory/alerts/low-stock'),
  getRiderInventory: (riderId) => axios.get(`/inventory/rider/${riderId}`),
  assign: (data) => axios.post('/inventory/assign', data),
  return: (data) => axios.post('/inventory/return', data),
  getMyInventory: () => axios.get('/inventory/rider/me'),
};