import api from './api';
import { ApiResponse, Receipt } from '@/types';

export const receiptApi = {
  getAll: async (filters?: {
    status?: string;
    search?: string;
  }): Promise<ApiResponse<Receipt[]>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const response = await api.get<ApiResponse<Receipt[]>>(
      `/receipts?${params.toString()}`
    );
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Receipt>> => {
    const response = await api.get<ApiResponse<Receipt>>(`/receipts/${id}`);
    return response.data;
  },

  create: async (receipt: Omit<Receipt, '_id' | 'createdAt' | 'reference'> & { scheduleDate?: string | Date }): Promise<ApiResponse<Receipt>> => {
    const response = await api.post<ApiResponse<Receipt>>('/receipts', receipt);
    return response.data;
  },

  update: async (id: string, receipt: Partial<Receipt> & { scheduleDate?: string | Date }): Promise<ApiResponse<Receipt>> => {
    const response = await api.put<ApiResponse<Receipt>>(`/receipts/${id}`, receipt);
    return response.data;
  },

  validate: async (id: string): Promise<ApiResponse<Receipt>> => {
    const response = await api.post<ApiResponse<Receipt>>(`/receipts/${id}/validate`);
    return response.data;
  },

  moveToReady: async (id: string): Promise<ApiResponse<Receipt>> => {
    const response = await api.post<ApiResponse<Receipt>>(`/receipts/${id}/ready`);
    return response.data;
  },
};

