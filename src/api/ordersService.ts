import http from './http';
import { Order, CreateOrderDto, UpdateOrderDto } from '../types';

// Backend order shape (example)
interface BackendOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice?: number;
}

interface BackendOrder {
  id: string;
  customerId: string;
  orderDate: string;
  totalAmount: number;
  status: number | string;
  customer?: any;
  orderItems: BackendOrderItem[];
}

export const ordersService = {
  getAll: async (): Promise<Order[]> => {
    const response = await http.get<BackendOrder[]>('/api/order/all');
    const data = response.data;

    // Map backend shape to frontend Order
    return data.map((o) => ({
      id: o.id,
      total: o.totalAmount,
      created_at: o.orderDate,
      status: typeof o.status === 'number' ? (o.status === 1 ? 'pending' : o.status === 2 ? 'completed' : String(o.status)) : String(o.status),
      items: (o.orderItems || []).map((it) => ({
        product_id: it.productId,
        product_name: it.productName,
        quantity: it.quantity,
        price: it.unitPrice,
      })),
    }));
  },

  getById: async (id: string): Promise<Order> => {
    // Some backends return a single order via query string (e.g. /api/order?Id={id}).
    // Request using the same pattern to match the server behavior.
    const response = await http.get<BackendOrder>(`/api/order?Id=${encodeURIComponent(id)}`);
    const o = response.data;
    return {
      id: o.id,
      total: o.totalAmount,
      created_at: o.orderDate,
      status: typeof o.status === 'number' ? (o.status === 1 ? 'pending' : o.status === 2 ? 'completed' : String(o.status)) : String(o.status),
      items: (o.orderItems || []).map((it) => ({
        product_id: it.productId,
        product_name: it.productName,
        quantity: it.quantity,
        price: it.unitPrice,
      })),
    };
  },

  create: async (data: CreateOrderDto): Promise<Order> => {
    // Backend expects:
    // POST /api/order/cadastrar
    // body: { customerId: string, items: [{ productId: string, productName, quantity, unitPrice }] }
    const payload = {
      customerId: data.customerId,
      items: data.items.map((it) => ({
        productId: String(it.product_id),
        productName: it.product_name ?? it.product_name ?? '',
        quantity: it.quantity,
        unitPrice: it.price,
      })),
    };

    const response = await http.post<BackendOrder>('/api/order/cadastrar', payload);
    const o = response.data;

    // map created order to frontend Order
    return {
      id: o.id,
      total: o.totalAmount,
      created_at: o.orderDate,
      status: typeof o.status === 'number' ? (o.status === 1 ? 'pending' : o.status === 2 ? 'completed' : String(o.status)) : String(o.status),
      items: (o.orderItems || []).map((it) => ({
        product_id: it.productId,
        product_name: it.productName,
        quantity: it.quantity,
        price: it.unitPrice,
      })),
    };
  },

  update: async (id: string, data: UpdateOrderDto): Promise<Order> => {
    // Backend expects a PUT to /api/order with the full order payload.
    // Build payload to match backend schema: { id, totalAmount, status, items: [{ productId, productName, quantity, unitPrice }] }
    const totalAmount = data.items.reduce((sum, it) => sum + it.quantity * it.price, 0);
    const statusNumber = (data as any).status
      ? (typeof (data as any).status === 'number' ? (data as any).status : (String((data as any).status).toLowerCase() === 'completed' ? 2 : 1))
      : 1;

    const payload = {
      id,
      totalAmount,
      status: statusNumber,
      items: data.items.map((it) => ({
        productId: String(it.product_id),
        productName: it.product_name ?? '',
        quantity: it.quantity,
        unitPrice: it.price,
      })),
    };

    const response = await http.put<BackendOrder>('/api/order', payload);
    const o = response.data;
    return {
      id: o.id,
      total: o.totalAmount,
      created_at: o.orderDate,
      status: typeof o.status === 'number' ? (o.status === 1 ? 'pending' : o.status === 2 ? 'completed' : String(o.status)) : String(o.status),
      items: (o.orderItems || []).map((it) => ({
        product_id: it.productId,
        product_name: it.productName,
        quantity: it.quantity,
        price: it.unitPrice,
      })),
    };
  },

  delete: async (id: string): Promise<void> => {
    await http.delete(`/api/order/${id}`);
  },
};
