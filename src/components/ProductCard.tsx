import { useNavigate } from 'react-router-dom';
import { Edit } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow relative group">
      <button
        onClick={() => navigate(`/products/${product.id}/edit`)}
        className="absolute top-3 right-3 p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors opacity-0 group-hover:opacity-100"
        title="Editar produto"
      >
        <Edit className="w-4 h-4" />
      </button>
      <h3 className="text-lg font-semibold text-gray-900 mb-2 pr-10">{product.name}</h3>
      <p className="text-xl font-bold text-blue-600">{formatCurrency(product.price)}</p>
    </div>
  );
};
