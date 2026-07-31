import axios from './axios';

export const riderAPI = {
  getAll: () => axios.get('/riders'),
  getPending: () => axios.get('/riders/pending'),
  verify: (id) => axios.put(`/riders/${id}/verify`),
  deactivate: (id) => axios.put(`/riders/${id}/deactivate`),
  activate: (id) => axios.put(`/riders/${id}/activate`),
  getSummary: (id) => axios.get(`/riders/${id}/summary`),
  getMyInventory: () => axios.get('/riders/me'),
};