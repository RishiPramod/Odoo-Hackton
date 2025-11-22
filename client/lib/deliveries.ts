import api from './api';
import { ApiResponse, Delivery } from '@/types';

export const deliveryApi = {
  getAll: async (filters?: {
    status?: string;
    search?: string;
  }): Promise<ApiResponse<Delivery[]>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const response = await api.get<ApiResponse<Delivery[]>>(
      `/deliveries?${params.toString()}`
    );
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Delivery>> => {
    const response = await api.get<ApiResponse<Delivery>>(`/deliveries/${id}`);
    return response.data;
  },

  create: async (delivery: Omit<Delivery, '_id' | 'createdAt' | 'reference'>): Promise<ApiResponse<Delivery>> => {
    const response = await api.post<ApiResponse<Delivery>>('/deliveries', delivery);
    return response.data;
  },

  update: async (id: string, delivery: Partial<Delivery>): Promise<ApiResponse<Delivery>> => {
    const response = await api.put<ApiResponse<Delivery>>(`/deliveries/${id}`, delivery);
    return response.data;
  },

  validate: async (id: string): Promise<ApiResponse<Delivery>> => {
    const response = await api.post<ApiResponse<Delivery>>(`/deliveries/${id}/validate`);
    return response.data;
  },

  moveToReady: async (id: string): Promise<ApiResponse<Delivery>> => {
    const response = await api.post<ApiResponse<Delivery>>(`/deliveries/${id}/ready`);
    return response.data;
  },
};

