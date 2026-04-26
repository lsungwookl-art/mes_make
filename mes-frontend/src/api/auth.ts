import apiClient from './client';
import type { ApiResponse, LoginRequest, LoginResponse, MeResponse } from '../types';

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data);
    return res.data.data;
  },
  refresh: async (refreshToken: string): Promise<LoginResponse> => {
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/refresh', { refreshToken });
    return res.data.data;
  },
  me: async (): Promise<MeResponse> => {
    const res = await apiClient.get<ApiResponse<MeResponse>>('/auth/me');
    return res.data.data;
  },
};
