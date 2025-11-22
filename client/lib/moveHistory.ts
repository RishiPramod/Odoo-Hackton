import api from './api';
import { ApiResponse, StockLedger } from '@/types';

export const moveHistoryApi = {
  getAll: async (filters?: {
    warehouseId?: string;
    locationId?: string;
    productId?: string;
    operationType?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<StockLedger[]>> => {
    const params = new URLSearchParams();
    if (filters?.warehouseId) params.append('warehouseId', filters.warehouseId);
    if (filters?.locationId) params.append('locationId', filters.locationId);
    if (filters?.productId) params.append('productId', filters.productId);
    if (filters?.operationType) params.append('operationType', filters.operationType);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get<ApiResponse<StockLedger[]>>(
      `/move-history?${params.toString()}`
    );
    return response.data;
  },
};

