import axios from 'axios';
import { auth } from './firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const brokerAPI = {
  add: (data) => api.post('/brokers', data),
  list: () => api.get('/brokers'),
  remove: (brokerId) => api.delete(`/brokers/${brokerId}`)
};

export const backtestAPI = {
  run: (data) => api.post('/backtest', data)
};

export const deploymentAPI = {
  create: (data) => api.post('/deployments', data),
  stop: (deploymentId) => api.post(`/deployments/${deploymentId}/stop`),
  list: () => api.get('/deployments')
};

export const analyticsAPI = {
  getTrades: (params) => api.get('/analytics/trades', { params }),
  getSummary: () => api.get('/analytics/summary')
};

export default api;
