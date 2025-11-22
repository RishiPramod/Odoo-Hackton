import api from './api';
import { ApiResponse, Product, StockLocation } from '@/types';

export const productApi = {
  getAll: async (filters?: {
    category?: string;
    locationId?: string;
    lowStock?: boolean;
  }): Promise<ApiResponse<Product[]>> => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.locationId) params.append('locationId', filters.locationId);
    if (filters?.lowStock) params.append('lowStock', 'true');

    const response = await api.get<ApiResponse<Product[]>>(
      `/products?${params.toString()}`
    );
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Product>> => {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data;
  },

  create: async (product: Omit<Product, '_id' | 'createdAt'>): Promise<ApiResponse<Product>> => {
    const response = await api.post<ApiResponse<Product>>('/products', product);
    return response.data;
  },

  update: async (id: string, product: Partial<Product>): Promise<ApiResponse<Product>> => {
    const response = await api.put<ApiResponse<Product>>(`/products/${id}`, product);
    return response.data;
  },

  getStock: async (id: string): Promise<ApiResponse<StockLocation[]>> => {
    const response = await api.get<ApiResponse<StockLocation[]>>(`/products/${id}/stock`);
    return response.data;
  },
};

