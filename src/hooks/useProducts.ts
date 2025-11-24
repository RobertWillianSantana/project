import { useCallback } from 'react';
import { productsService, CreateProductDto, UpdateProductDto } from '../api/productsService';
import { useProductsStore } from '../store/products.store';

export const useProducts = () => {
  const {
    products,
    currentProduct,
    isLoading,
    error,
    setProducts,
    setCurrentProduct,
    setLoading,
    setError,
    addProduct,
    updateProduct: updateProductInStore,
  } = useProductsStore();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsService.getAll();
      setProducts(data);
    } catch (err) {
      setError('Erro ao carregar produtos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [setProducts, setLoading, setError]);

  const fetchProductById = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsService.getById(id);
      setCurrentProduct(data);
      return data;
    } catch (err) {
      setError('Erro ao carregar produto');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setCurrentProduct, setLoading, setError]);

  const createProduct = useCallback(async (productData: CreateProductDto) => {
    setLoading(true);
    setError(null);
    try {
      const newProduct = await productsService.create(productData);
      addProduct(newProduct);
      return newProduct;
    } catch (err) {
      setError('Erro ao criar produto');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [addProduct, setLoading, setError]);

  const updateProduct = useCallback(async (id: number, productData: UpdateProductDto) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await productsService.update(id, productData);
      updateProductInStore(id, updated);
      return updated;
    } catch (err) {
      setError('Erro ao atualizar produto');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [updateProductInStore, setLoading, setError]);

  return {
    products,
    currentProduct,
    isLoading,
    error,
    fetchProducts,
    fetchProductById,
    createProduct,
    updateProduct,
  };
};
