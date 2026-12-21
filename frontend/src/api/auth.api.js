import { apiClient } from './client.js';

export const signupApi = async ({ username, email, password }) => {
  const response = await apiClient.post('/auth/signup', { username, email, password });
  return response.data?.data?.user;
};

export const loginApi = async ({ email, password }) => {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data?.data?.user;
};

export const logoutApi = async () => {
  await apiClient.post('/auth/logout');
};

export const getMeApi = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data?.data?.user;
};
