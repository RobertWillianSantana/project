import { useCallback } from 'react';
import { customerService } from '../api/customerService';
import { useCustomerStore } from '../store/customer.store';

export const useCustomer = () => {
  const { customer, isLoading, error, setCustomer, setLoading, setError } = useCustomerStore();

  const fetchCustomer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await customerService.get();
      setCustomer(data);
    } catch (err) {
      setError('Erro ao carregar cliente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [setCustomer, setLoading, setError]);

  return {
    customer,
    isLoading,
    error,
    fetchCustomer,
  };
};
