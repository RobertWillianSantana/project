import http from './http';
import { Product } from '../types';

export interface CreateProductDto {
  name: string;
  price: number;
}

export interface UpdateProductDto {
  name: string;
  price: number;
}

export const productsService = {
  getAll: async (): Promise<Product[]> => {
    const response = await http.get<Product[]>('/api/products/all');
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await http.get<Product>(`/api/products/${id}`);
    return response.data;
  },

  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await http.post<Product>('/api/products/cadastrar', data);
    return response.data;
  },

  update: async (id: number, data: UpdateProductDto): Promise<Product> => {
    const response = await http.put<Product>(`/api/products/${id}`, data);
    return response.data;
  },
};
