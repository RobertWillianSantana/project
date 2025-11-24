import http from './http';
import { Customer } from '../types';

export const customerService = {
  get: async (): Promise<Customer> => {
    // O backend expõe a rota com ortografia 'custumer' (sem o "o").
    // Usamos a mesma rota que o servidor está servindo para evitar 404.
    const response = await http.get<Customer>('/api/custumer');
    return response.data;
  },
};
