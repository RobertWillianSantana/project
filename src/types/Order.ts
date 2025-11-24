export interface OrderItem {
  product_id: string;
  product_name?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  total: number;
  created_at: string;
  status: string;
  items: OrderItem[];
}

export interface CreateOrderDto {
  customerId: string;
  items: OrderItem[];
}

export interface UpdateOrderDto {
  customerId?: string;
  items: OrderItem[];
}
