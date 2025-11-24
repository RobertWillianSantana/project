import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { Order } from '../types';
import { formatCurrency, formatDateShort } from '../utils/formatters';

interface OrderCardProps {
  order: Order;
  onRequestDelete: (id: string) => void;
}

export const OrderCard = ({ order, onRequestDelete }: OrderCardProps) => {
  const navigate = useNavigate();

  return (
    <tr className="border-b hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3 text-sm font-medium text-gray-900">#{order.id}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(order.total)}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{formatDateShort(order.created_at)}</td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
            order.status === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : order.status === 'completed'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {order.status === 'pending' ? 'Pendente' : order.status === 'completed' ? 'Concluído' : order.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/orders/${order.id}`)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Ver Detalhes"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate(`/orders/${order.id}/edit`)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            title="Editar"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onRequestDelete(order.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Excluir"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};
