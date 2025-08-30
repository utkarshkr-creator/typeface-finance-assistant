import axiosInstance from './axios';
import type { Category } from '../utils/types';

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await axiosInstance.get('/categories');
    
    // Debug log
    console.log('Raw categories response:', response.data);
    
    // Handle different response structures
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data?.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (response.data?.categories && Array.isArray(response.data.categories)) {
      return response.data.categories;
    } else {
      console.error('Unexpected categories response structure:', response.data);
      return [];
    }
  },
};