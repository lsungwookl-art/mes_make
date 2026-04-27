import apiClient from './client';
import type { ApiResponse, StandardExistsResponse } from '../types';

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const standardApi = {
  exists: async (partNo: string): Promise<StandardExistsResponse> => {
    const res = await apiClient.get<ApiResponse<StandardExistsResponse>>(
      `/standards/${encodeURIComponent(partNo)}/exists`,
    );
    return res.data.data;
  },
  /** PDF 인라인 URL (iframe src에 직접 사용) */
  pdfUrl: (partNo: string): string =>
    `${BASE}/standards/${encodeURIComponent(partNo)}`,

  upload: async (partNo: string, file: File): Promise<void> => {
    const form = new FormData();
    form.append('file', file);
    await apiClient.post(`/standards/${encodeURIComponent(partNo)}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
