import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired token sends the user back to the login page. A wrong password must not.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.startsWith('/api/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export const errorText = (err, fallback) =>
  err.response?.data?.message || (err.response ? fallback : 'Cannot reach the server. Is the backend running?');

export default api;
