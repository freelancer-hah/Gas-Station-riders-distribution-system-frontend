import axios from './axios';

export const dashboardAPI = {
  getAdmin: () => axios.get('/dashboard/admin'),
  getRider: () => axios.get('/dashboard/rider'),
  getRiderDaily: () => axios.get('/dashboard/rider/daily'),
  getSalesReport: (params) => axios.get('/dashboard/reports/sales', { params }),
  getOutstandingReport: () => axios.get('/dashboard/reports/outstanding'),
  getExpenseReport: (params) => axios.get('/dashboard/reports/expenses', { params }),
  getInventoryReport: () => axios.get('/dashboard/reports/inventory'),
  getRiderPerformance: (params) => axios.get('/dashboard/reports/rider-performance', { params }),
  getSummary: () => axios.get('/dashboard/reports/summary'),
};