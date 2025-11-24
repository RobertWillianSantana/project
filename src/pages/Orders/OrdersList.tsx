import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useOrders } from '../../hooks/useOrders';
import { OrderCard } from '../../components/OrderCard';
import { Loading } from '../../components/Loading';
import { ErrorMessage } from '../../components/ErrorMessage';

export const OrdersList = () => {
  const navigate = useNavigate();
  const { orders, isLoading, error, fetchOrders, deleteOrder } = useOrders();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    // Always fetch orders on mount so the list is up-to-date when
    // navigating back from details or other pages.
    fetchOrders();
  }, [fetchOrders]);

  const handleDeleteConfirmed = async () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setConfirmOpen(false);
    setPendingDeleteId(null);
    const success = await deleteOrder(id);
    if (success) {
      await fetchOrders();
    }
  };

  const handleDeleteRequest = (id: string) => {
    setPendingDeleteId(id);
    setConfirmOpen(true);
  };

  if (isLoading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Pedidos</h1>
          <button
            onClick={() => navigate('/orders/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Criar Pedido
          </button>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorMessage message={error} />
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <p className="text-gray-500 text-lg">Nenhum pedido encontrado</p>
            <button
              onClick={() => navigate('/orders/new')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Criar primeiro pedido
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Total</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Data</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} onRequestDelete={handleDeleteRequest} />
                ))}
              </tbody>
            </table>
          </div>
        )}
            <ConfirmDialog
              open={confirmOpen}
              title="Excluir Pedido"
              message="Tem certeza que deseja excluir este pedido?"
              confirmText="Excluir"
              cancelText="Cancelar"
              onConfirm={handleDeleteConfirmed}
              onCancel={() => {
                setConfirmOpen(false);
                setPendingDeleteId(null);
              }}
            />
      </div>
    </div>
  );
};
