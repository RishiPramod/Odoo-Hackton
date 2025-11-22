import api from './api';
import { ApiResponse, Warehouse } from '@/types';

export const warehouseApi = {
  getAll: async (): Promise<ApiResponse<Warehouse[]>> => {
    const response = await api.get<ApiResponse<Warehouse[]>>('/warehouses');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Warehouse>> => {
    const response = await api.get<ApiResponse<Warehouse>>(`/warehouses/${id}`);
    return response.data;
  },

  create: async (warehouse: Omit<Warehouse, '_id' | 'createdAt'>): Promise<ApiResponse<Warehouse>> => {
    const response = await api.post<ApiResponse<Warehouse>>('/warehouses', warehouse);
    return response.data;
  },

  update: async (id: string, warehouse: Partial<Warehouse>): Promise<ApiResponse<Warehouse>> => {
    const response = await api.put<ApiResponse<Warehouse>>(`/warehouses/${id}`, warehouse);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/warehouses/${id}`);
    return response.data;
  },
};

