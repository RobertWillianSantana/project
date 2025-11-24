import { create } from 'zustand';
import { Customer } from '../types';

interface CustomerState {
  customer: Customer | null;
  isLoading: boolean;
  error: string | null;
  setCustomer: (customer: Customer | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  customer: null,
  isLoading: false,
  error: null,
  setCustomer: (customer) => set({ customer }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
