import apiClient from './client';
import type {
  ApiResponse, DefectCreateRequest, DefectSummaryItem,
  DefectWeeklyItem, DefectMonthlyItem, DefectTypeItem,
} from '../types';

export const defectApi = {
  save: async (data: DefectCreateRequest): Promise<void> => {
    await apiClient.post('/defects', data);
  },
  todaySummary: async (): Promise<DefectSummaryItem[]> => {
    const res = await apiClient.get<ApiResponse<DefectSummaryItem[]>>('/defects/summary/today');
    return res.data.data;
  },
  weeklySummary: async (): Promise<DefectWeeklyItem[]> => {
    const res = await apiClient.get<ApiResponse<DefectWeeklyItem[]>>('/defects/summary/weekly');
    return res.data.data;
  },
  monthlySummary: async (): Promise<DefectMonthlyItem[]> => {
    const res = await apiClient.get<ApiResponse<DefectMonthlyItem[]>>('/defects/summary/monthly');
    return res.data.data;
  },
  typeSummary: async (): Promise<DefectTypeItem[]> => {
    const res = await apiClient.get<ApiResponse<DefectTypeItem[]>>('/defects/summary/type');
    return res.data.data;
  },
};
