import { create } from 'zustand';
import { Order } from '../types';

interface OrdersState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;
  setOrders: (orders: Order[]) => void;
  setCurrentOrder: (order: Order | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Order) => void;
  removeOrder: (id: string) => void;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
  setOrders: (orders) => set({ orders }),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  addOrder: (order) => set((state) => ({ orders: [...state.orders, order] })),
  updateOrder: (id, order) => set((state) => ({
    orders: state.orders.map((o) => (o.id === id ? order : o)),
  })),
  removeOrder: (id) => set((state) => ({
    orders: state.orders.filter((o) => o.id !== id),
  })),
}));
