import { create } from 'zustand';
import type { OrderDetail, OrderSummary, PageResponse } from '../types';
import { orderApi } from '../api/orders';

interface OrderState {
  orders: OrderSummary[];
  totalElements: number;
  currentPage: number;
  selectedOrder: OrderDetail | null;
  statusFilter: string;
  keyword: string;
  isLoading: boolean;
  isDetailLoading: boolean;
  lastUpdated: Date | null;

  fetchOrders: () => Promise<void>;
  fetchOrderDetail: (id: number) => Promise<void>;
  setStatusFilter: (status: string) => void;
  setKeyword: (keyword: string) => void;
  setCurrentPage: (page: number) => void;
  clearSelectedOrder: () => void;
}

/**
 * 발주 전역 상태 (Zustand)
 * - 1분 Polling은 컴포넌트에서 useEffect로 fetchOrders() 반복 호출
 */
export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  totalElements: 0,
  currentPage: 0,
  selectedOrder: null,
  statusFilter: '',
  keyword: '',
  isLoading: false,
  isDetailLoading: false,
  lastUpdated: null,

  fetchOrders: async () => {
    set({ isLoading: true });
    try {
      const { statusFilter, keyword, currentPage } = get();
      const result: PageResponse<OrderSummary> = await orderApi.getOrders({
        status: statusFilter || undefined,
        keyword: keyword || undefined,
        page: currentPage,
        size: 20,
      });
      set({
        orders: result.content,
        totalElements: result.totalElements,
        lastUpdated: new Date(),
      });
    } catch (err) {
      console.error('발주 목록 조회 실패:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchOrderDetail: async (id: number) => {
    set({ isDetailLoading: true });
    try {
      const detail = await orderApi.getOrderDetail(id);
      set({ selectedOrder: detail });
    } catch (err) {
      console.error('발주 상세 조회 실패:', err);
    } finally {
      set({ isDetailLoading: false });
    }
  },

  setStatusFilter: (status: string) => set({ statusFilter: status, currentPage: 0 }),
  setKeyword: (keyword: string) => set({ keyword, currentPage: 0 }),
  setCurrentPage: (page: number) => set({ currentPage: page }),
  clearSelectedOrder: () => set({ selectedOrder: null }),
}));
