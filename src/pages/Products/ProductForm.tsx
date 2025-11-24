import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Loading } from '../../components/Loading';

export const ProductForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const { currentProduct, isLoading, createProduct, updateProduct, fetchProductById } = useProducts();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode && id) {
      fetchProductById(Number(id));
    }
  }, [id, isEditMode, fetchProductById]);

  useEffect(() => {
    if (isEditMode && currentProduct) {
      setName(currentProduct.name);
      setPrice(currentProduct.price.toString());
    }
  }, [isEditMode, currentProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('O nome do produto é obrigatório');
      return;
    }

    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue <= 0) {
      setError('O preço deve ser um valor maior que zero');
      return;
    }

    if (isEditMode && id) {
      const result = await updateProduct(Number(id), { name: name.trim(), price: priceValue });
      if (result) {
        navigate('/products');
      }
    } else {
      const result = await createProduct({ name: name.trim(), price: priceValue });
      if (result) {
        navigate('/products');
      }
    }
  };

  if (isEditMode && isLoading && !currentProduct) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {isEditMode ? 'Editar Produto' : 'Cadastrar Novo Produto'}
          </h1>

          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Produto
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Notebook Dell Inspiron"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                  Preço (R$)
                </label>
                <input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: 3499.99"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading
                  ? isEditMode
                    ? 'Atualizando...'
                    : 'Cadastrando...'
                  : isEditMode
                  ? 'Atualizar Produto'
                  : 'Cadastrar Produto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
