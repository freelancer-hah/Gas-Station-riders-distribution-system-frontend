import axios from './axios';

export const authAPI = {
  login: (credentials) => axios.post('/auth/login', credentials),
  signup: (userData) => axios.post('/auth/signup', userData),
  getMe: () => axios.get('/auth/me'),
  registerStaff: (staffData) => axios.post('/auth/register-staff', staffData),
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  }
};