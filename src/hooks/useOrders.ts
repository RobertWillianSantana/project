import { useCallback } from 'react';
import { ordersService } from '../api/ordersService';
import { useOrdersStore } from '../store/orders.store';
import { CreateOrderDto, UpdateOrderDto } from '../types';

export const useOrders = () => {
  const {
    orders,
    currentOrder,
    isLoading,
    error,
    setOrders,
    setCurrentOrder,
    setLoading,
    setError,
    addOrder,
    updateOrder: updateOrderInStore,
    removeOrder,
  } = useOrdersStore();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersService.getAll();
      setOrders(data);
    } catch (err) {
      setError('Erro ao carregar pedidos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [setOrders, setLoading, setError]);

  const fetchOrderById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersService.getById(id);
      setCurrentOrder(data);
      return data;
    } catch (err) {
      setError('Erro ao carregar pedido');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setCurrentOrder, setLoading, setError]);

  const createOrder = useCallback(async (orderData: CreateOrderDto) => {
    setLoading(true);
    setError(null);
    try {
      const newOrder = await ordersService.create(orderData);
      addOrder(newOrder);
      return newOrder;
    } catch (err) {
      setError('Erro ao criar pedido');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [addOrder, setLoading, setError]);

  const updateOrder = useCallback(async (id: string, orderData: UpdateOrderDto) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await ordersService.update(id, orderData);
      updateOrderInStore(id, updated);
      return updated;
    } catch (err) {
      setError('Erro ao atualizar pedido');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [updateOrderInStore, setLoading, setError]);

  const deleteOrder = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await ordersService.delete(id);
      removeOrder(id);
      return true;
    } catch (err) {
      setError('Erro ao excluir pedido');
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [removeOrder, setLoading, setError]);

  return {
    orders,
    currentOrder,
    isLoading,
    error,
    fetchOrders,
    fetchOrderById,
    createOrder,
    updateOrder,
    deleteOrder,
  };
};
