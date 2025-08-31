import axiosInstance from './axios';
import type { Transaction, TransactionForm } from '../utils/types';

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const transactionsApi = {
  getAll: async (startDate?: string, endDate?: string): Promise<Transaction[]> => {
    const response = await axiosInstance.get<PaginatedResponse<Transaction>>('/transactions', {
      params: { startDate, endDate },
    });
    return response.data.items || [];
  },

  getAllPaginated: async (
    startDate?: string, 
    endDate?: string, 
    page: number = 1, 
    limit: number = 20
  ): Promise<PaginatedResponse<Transaction>> => {
    const response = await axiosInstance.get<PaginatedResponse<Transaction>>('/transactions', {
      params: { startDate, endDate, page, limit },
    });
    return response.data;
  },

  create: async (data: TransactionForm): Promise<Transaction> => {
    const response = await axiosInstance.post('/transactions', {
      ...data,
      amount: Number(data.amount),
    });
    return response.data;
  },

  update: async (id: number, data: Partial<TransactionForm>): Promise<Transaction> => {
    const response = await axiosInstance.put(`/transactions/${id}`, {
      ...data,
      amount: data.amount ? Number(data.amount) : undefined,
    });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/transactions/${id}`);
  },

  getByCategory: async (): Promise<any[]> => {
    const response = await axiosInstance.get('/transactions/by-category');
    console.log("by-category api",response)
    return response.data;
  },

  getByCategoryByDate: async (category: string): Promise<any> => {
    const response = await axiosInstance.get(`/transactions/by-category/${category}/by-date`);
    console.log(`/transactions/by-category/${category}/by-date`);
    console.log("by date",response);
    return response.data;
  },
};