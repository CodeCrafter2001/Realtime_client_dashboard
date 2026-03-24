import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:4000/api',
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const res = await axios.post('http://localhost:4000/api/auth/refresh', {}, { withCredentials: true });
      localStorage.setItem('accessToken', res.data.accessToken);
      original.headers.Authorization = `Bearer ${res.data.accessToken}`;
      return api(original);
    }
    return Promise.reject(error);
  }
);
