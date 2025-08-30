import axios from 'axios';
import type { AuthResponse } from '../utils/types';

const AUTH_BASE_URL = 'http://localhost:4000/api/auth';

export const authApi = {
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await axios.post(`${AUTH_BASE_URL}/register`, {
      name,
      email,
      password,
    });
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await axios.post(`${AUTH_BASE_URL}/login`, {
      email,
      password,
    });
    return response.data;
  },

  // OAuth login endpoints
  googleLogin: async (code: string): Promise<AuthResponse> => {
    const response = await axios.post(`${AUTH_BASE_URL}/google`, { code });
    return response.data;
  },

  githubLogin: async (code: string): Promise<AuthResponse> => {
    const response = await axios.post(`${AUTH_BASE_URL}/github`, { code });
    return response.data;
  },
};