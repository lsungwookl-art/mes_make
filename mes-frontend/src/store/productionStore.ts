import { create } from 'zustand';
import type { OrderSummary } from '../types';
import { orderApi } from '../api/orders';

interface ProductionState {
  selectedLineId: number | null;
  selectedLineNumber: number | null;
  todoOrders: OrderSummary[];
  doneOrders: OrderSummary[];
  selectedOrder: OrderSummary | null;
  isLoading: boolean;
  lastUpdated: Date | null;

  setLine: (lineId: number, lineNumber: number) => void;
  fetchOrders: () => Promise<void>;
  completeOrder: (id: number) => Promise<void>;
  selectOrder: (order: OrderSummary | null) => void;
}

export const useProductionStore = create<ProductionState>((set, get) => ({
  selectedLineId: null,
  selectedLineNumber: null,
  todoOrders: [],
  doneOrders: [],
  selectedOrder: null,
  isLoading: false,
  lastUpdated: null,

  setLine: (lineId, lineNumber) =>
    set({ selectedLineId: lineId, selectedLineNumber: lineNumber, selectedOrder: null, todoOrders: [], doneOrders: [] }),

  fetchOrders: async () => {
    const { selectedLineId } = get();
    if (!selectedLineId) return;
    set({ isLoading: true });
    try {
      const orders = await orderApi.getByLine(selectedLineId);
      set({
        todoOrders: orders.filter((o) => o.status === 'TODO'),
        doneOrders: orders.filter((o) => o.status === 'DONE'),
        lastUpdated: new Date(),
      });
    } catch (err) {
      console.error('발주 조회 실패:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  completeOrder: async (id: number) => {
    try {
      const updated = await orderApi.complete(id);
      set((state) => ({
        todoOrders: state.todoOrders.filter((o) => o.id !== id),
        doneOrders: [updated, ...state.doneOrders],
        selectedOrder: state.selectedOrder?.id === id ? null : state.selectedOrder,
      }));
    } catch (err) {
      console.error('완료 처리 실패:', err);
      throw err;
    }
  },

  selectOrder: (order) => set({ selectedOrder: order }),
}));
