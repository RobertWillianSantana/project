import axios, { AxiosError } from 'axios';

const API_BASE_URL = 'http://localhost:5247/';

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const errorMessage = error.response?.data || error.message || 'Erro desconhecido';
    console.error('Erro na requisição:', errorMessage);
    return Promise.reject(error);
  }
);

export default http;
