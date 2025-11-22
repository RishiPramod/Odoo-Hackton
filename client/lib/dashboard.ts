import api from './api';
import { ApiResponse, DashboardKPIs } from '@/types';

export interface DashboardFilters {
  documentTypes: string[];
  statuses: Record<string, string[]>;
  warehouses: Array<{ id: string; name: string; shortCode: string }>;
  categories: string[];
}

export const dashboardApi = {
  getKPIs: async (): Promise<ApiResponse<DashboardKPIs>> => {
    const response = await api.get<ApiResponse<DashboardKPIs>>('/dashboard/kpis');
    return response.data;
  },

  getFilters: async (): Promise<ApiResponse<DashboardFilters>> => {
    const response = await api.get<ApiResponse<DashboardFilters>>('/dashboard/filters');
    return response.data;
  },
};

