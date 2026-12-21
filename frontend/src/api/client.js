import axios from 'axios';

const STATE_CHANGING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 25000,
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (STATE_CHANGING_METHODS.has(method)) {
    config.headers = config.headers || {};
    config.headers['X-Requested-With'] = 'Orbit';
  }
  return config;
});

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request took too long to respond. Please try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the Orbit server. Please check your connection.';
  }
  return fallback;
};
