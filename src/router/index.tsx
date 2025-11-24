import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { OrdersList } from '../pages/Orders/OrdersList';
import { OrderDetails } from '../pages/Orders/OrderDetails';
import { OrderForm } from '../pages/Orders/OrderForm';
import { ProductsList } from '../pages/Products/ProductsList';
import { ProductForm } from '../pages/Products/ProductForm';
import { CustomerInfo } from '../pages/Customer/CustomerInfo';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/orders" replace />} />
          <Route path="orders" element={<OrdersList />} />
          <Route path="orders/new" element={<OrderForm />} />
          <Route path="orders/:id" element={<OrderDetails />} />
          <Route path="orders/:id/edit" element={<OrderForm />} />
          <Route path="products" element={<ProductsList />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="customer" element={<CustomerInfo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
