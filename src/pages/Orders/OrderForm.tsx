import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useOrders } from '../../hooks/useOrders';
import { useCustomer } from '../../hooks/useCustomer';
import { useProducts } from '../../hooks/useProducts';
import { Loading } from '../../components/Loading';
import { ErrorMessage } from '../../components/ErrorMessage';
import { formatCurrency } from '../../utils/formatters';
import { OrderItem } from '../../types';

export const OrderForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const { currentOrder, isLoading: orderLoading, createOrder, updateOrder, fetchOrderById, fetchOrders } = useOrders();
  const { products, isLoading: productsLoading, fetchProducts } = useProducts();
  const { customer, fetchCustomer } = useCustomer();

  const [items, setItems] = useState<OrderItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
    // ensure current customer is loaded so we can set customerId on the order
    fetchCustomer();
    if (isEditMode && id) {
      fetchOrderById(id);
    }
  }, [id, isEditMode, fetchProducts, fetchOrderById]);

  useEffect(() => {
    if (isEditMode && currentOrder) {
      setItems(currentOrder.items);
    }
  }, [isEditMode, currentOrder]);

  const addItem = () => {
    if (products.length === 0) return;

    const firstProduct = products[0];
    setItems([
      ...items,
      {
        product_id: firstProduct.id,
        product_name: firstProduct.name,
        quantity: 1,
        price: firstProduct.price,
      },
    ]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

const updateItem = (index: number, field: keyof OrderItem, value: number | string) => {
  const newItems = [...items];

  let normalized: string | number = value;

  // Only quantity should be normalized to number; product_id should remain a string
  if (field === 'quantity') {
    normalized = Number(value);
  }

  newItems[index] = { ...newItems[index], [field]: normalized } as OrderItem;

  if (field === 'product_id') {
    const idStr = String(normalized);
    const product = products.find((p) => String(p.id) === idStr);
    if (product) {
      newItems[index].product_name = product.name;
      newItems[index].price = product.price;
    }
  }

  setItems(newItems);
};

  const calculateTotal = (): number => {
    return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Adicione pelo menos um item ao pedido');
      return;
    }

    if (!customer) {
      setError('Cliente não carregado. Não é possível criar o pedido.');
      return;
    }

    // Sanitize items: ensure product_id is a valid number. If it's NaN, try to find by name.
    const sanitizedItems = items.map((it) => {
      const pid = Number(it.product_id);
      if (!Number.isNaN(pid)) return { ...it, product_id: String(pid) } as typeof it;

      const found = products.find((p) => p.name === it.product_name);
      if (found) {
        return { ...it, product_id: String(found.id) } as typeof it;
      }

      return { ...it, product_id: String(products[0]?.id ?? it.product_id) } as typeof it;
    });

    const orderData = { customerId: customer.id, items: sanitizedItems };

    if (isEditMode && id) {
      const result = await updateOrder(id, orderData);
      if (result) {
        navigate(`/orders/${id}`);
      }
    } else {
      const result = await createOrder(orderData);
      if (result) {
        // Refresh list from server to ensure newly-created order is present
        try {
          await fetchOrders();
        } catch (err) {
          // ignore fetch errors here; navigation should still occur
          console.error('Erro ao atualizar lista de pedidos após criação:', err);
        }
        navigate('/orders');
      }
    }
  };

  if (orderLoading || productsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <button
          onClick={() => navigate(isEditMode ? `/orders/${id}` : '/orders')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {isEditMode ? 'Editar Pedido' : 'Criar Novo Pedido'}
          </h1>

          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Itens do Pedido</h2>
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  disabled={products.length === 0}
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Item
                </button>
              </div>

              {products.length === 0 ? (
                <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg">
                  Nenhum produto disponível. Cadastre produtos primeiro.
                </div>
              ) : items.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  Nenhum item adicionado. Clique em "Adicionar Item" para começar.
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Produto</label>
                        <select
                          value={String(item.product_id)}
                          onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {products.map((product) => (
                            <option key={product.id} value={String(product.id)}>
                              {product.name} - {formatCurrency(product.price)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="w-40">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Subtotal</label>
                        <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg">
                          {formatCurrency(item.quantity * item.price)}
                        </div>
                      </div>

                      <div className="pt-8">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-semibold text-gray-900">Total:</span>
                <span className="text-3xl font-bold text-blue-600">{formatCurrency(calculateTotal())}</span>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate(isEditMode ? `/orders/${id}` : '/orders')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  disabled={items.length === 0 || orderLoading}
                >
                  {isEditMode ? 'Atualizar Pedido' : 'Criar Pedido'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
