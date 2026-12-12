import axios from 'axios';

const BASE_URL = '/api';

// For logged-in requests (sends the JWT token)
const api = axios.create({ baseURL: BASE_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// For public requests (register, customer payment page), no token
export const publicApi = axios.create({ baseURL: BASE_URL });

export default api;