import axiosInstance from './axios';
import type { Transaction, TransactionForm } from '../utils/types';

interface CursorPaginatedResponse<T> {
  items: T[];
  pagination: {
    hasNextPage: boolean;
    hasPrevPage: boolean;
    nextCursor: string | null;
    prevCursor: string | null;
    limit: number;
  };
}

interface CursorPaginationParams {
  startDate?: string;
  endDate?: string;
  cursor?: string;
  limit?: number;
  direction?: 'next' | 'prev';
  search?: string;
  kind?: string;
  categoryId?: number;
}

export const transactionsApi = {
  getAll: async (startDate?: string, endDate?: string): Promise<Transaction[]> => {
    const response = await axiosInstance.get<CursorPaginatedResponse<Transaction>>('/transactions', {
      params: { startDate, endDate, limit: 1000 }, // Get all for non-paginated calls
    });
    return response.data.items || [];
  },

  getAllPaginated: async (params: CursorPaginationParams): Promise<CursorPaginatedResponse<Transaction>> => {
    const response = await axiosInstance.get<CursorPaginatedResponse<Transaction>>('/transactions', {
      params: {
        startDate: params.startDate,
        endDate: params.endDate,
        cursor: params.cursor,
        limit: params.limit || 20,
        direction: params.direction || 'next',
        search: params.search,
        kind: params.kind,
        categoryId: params.categoryId
      },
    });
    return response.data;
  },

  // Keep existing methods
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
    return response.data;
  },

  getByCategoryByDate: async (category: string): Promise<any> => {
    const response = await axiosInstance.get(`/transactions/by-category/${category}/by-date`);
    return response.data;
  },
};