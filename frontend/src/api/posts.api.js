import { apiClient } from './client.js';

export const getFeedApi = async ({ page = 1, limit = 20 } = {}) => {
  const response = await apiClient.get('/posts', { params: { page, limit } });
  return response.data?.data;
};

export const createPostApi = async ({ text, file, onUploadProgress }) => {
  const trimmedText = (text || '').trim();

  if (file) {
    const formData = new FormData();
    formData.append('image', file);
    if (trimmedText) {
      formData.append('text', trimmedText);
    }

    const response = await apiClient.post('/posts', formData, {
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percent);
        }
      },
    });
    return response.data?.data?.post;
  }

  const response = await apiClient.post('/posts', { text: trimmedText });
  return response.data?.data?.post;
};

export const likePostApi = async (postId) => {
  const response = await apiClient.post(`/posts/${postId}/like`);
  return response.data?.data?.post;
};

export const unlikePostApi = async (postId) => {
  const response = await apiClient.delete(`/posts/${postId}/like`);
  return response.data?.data?.post;
};

export const addCommentApi = async ({ postId, text }) => {
  const response = await apiClient.post(`/posts/${postId}/comments`, { text });
  return response.data?.data;
};
