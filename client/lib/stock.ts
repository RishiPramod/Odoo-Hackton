import api from './api';
import { ApiResponse, Product } from '@/types';

export interface StockData {
  productId: string;
  productName: string;
  sku: string;
  perUnitCost: number;
  onHand: number;
  freeToUse: number;
  stock: Array<{
    locationId: string;
    quantity: number;
    freeToUse: number;
  }>;
}

export const stockApi = {
  getAll: async (): Promise<ApiResponse<StockData[]>> => {
    const response = await api.get<ApiResponse<StockData[]>>('/stock');
    return response.data;
  },

  update: async (data: {
    productId: string;
    locationId: string;
    quantity: number;
    freeToUse?: number;
  }): Promise<ApiResponse<Product>> => {
    const response = await api.put<ApiResponse<Product>>('/stock/update', data);
    return response.data;
  },
};

