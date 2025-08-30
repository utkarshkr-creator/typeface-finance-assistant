import axios from 'axios';
import { authStore } from '../auth/authStore';

const API_BASE_URL = 'http://localhost:4000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token and userId
axiosInstance.interceptors.request.use(
  (config) => {
    const token = authStore.getToken();
    const userId = authStore.getUserId();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add userId to params or body
    if (userId) {
      if (config.method === 'get' || config.method === 'delete') {
        config.params = {
          ...config.params,
          userId,
        };
      } else if (config.data) {
        config.data = {
          ...config.data,
          userId,
        };
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authStore.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;