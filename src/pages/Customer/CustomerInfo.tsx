import { useEffect } from 'react';
import { User, Mail, Phone } from 'lucide-react';
import { useCustomer } from '../../hooks/useCustomer';
import { Loading } from '../../components/Loading';
import { ErrorMessage } from '../../components/ErrorMessage';

export const CustomerInfo = () => {
  const { customer, isLoading, error, fetchCustomer } = useCustomer();

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <ErrorMessage message="Cliente não encontrado" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Informações do Cliente</h1>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{customer.name}</h2>
              <p className="text-gray-600">ID: #{customer.id}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="text-lg text-gray-900">{customer.email}</p>
              </div>
            </div>

            {customer.phone && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Telefone</p>
                  <p className="text-lg text-gray-900">{customer.phone}</p>
                </div>
              </div>
            )}

            {/* {customer.address && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Endereço</p>
                  <p className="text-lg text-gray-900">{customer.address}</p>
                </div>
              </div>
            )} */}
          </div>
        </div>
      </div>
    </div>
  );
};
