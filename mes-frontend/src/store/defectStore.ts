import { create } from 'zustand';
import type { DefectSummaryItem } from '../types';
import { defectApi } from '../api/defects';

interface DefectState {
  todaySummary: DefectSummaryItem[];
  isLoading: boolean;
  fetchTodaySummary: () => Promise<void>;
}

/** 사이드바 미니패널 + 불량현황 뷰에서 공유 */
export const useDefectStore = create<DefectState>((set) => ({
  todaySummary: [],
  isLoading: false,

  fetchTodaySummary: async () => {
    set({ isLoading: true });
    try {
      const data = await defectApi.todaySummary();
      set({ todaySummary: data });
    } catch (err) {
      console.error('불량 집계 조회 실패:', err);
    } finally {
      set({ isLoading: false });
    }
  },
}));
