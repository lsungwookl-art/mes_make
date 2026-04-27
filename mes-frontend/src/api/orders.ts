import apiClient from './client';
import type { ApiResponse, OrderSummary, OrderCreateRequest } from '../types';

export const orderApi = {
  getByLine: async (lineId: number): Promise<OrderSummary[]> => {
    const res = await apiClient.get<ApiResponse<OrderSummary[]>>('/orders', { params: { lineId } });
    return res.data.data;
  },
  create: async (data: OrderCreateRequest): Promise<OrderSummary> => {
    const res = await apiClient.post<ApiResponse<OrderSummary>>('/orders', data);
    return res.data.data;
  },
  complete: async (id: number): Promise<OrderSummary> => {
    const res = await apiClient.patch<ApiResponse<OrderSummary>>(`/orders/${id}/complete`);
    return res.data.data;
  },
};
