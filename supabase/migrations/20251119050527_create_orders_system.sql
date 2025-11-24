/*
  # Sistema de Pedidos - Criação de Tabelas

  ## Novas Tabelas
  
  ### `products`
  - `id` (serial, primary key) - ID único do produto
  - `name` (text) - Nome do produto
  - `price` (numeric) - Preço do produto
  - `created_at` (timestamptz) - Data de criação
  
  ### `customers`
  - `id` (serial, primary key) - ID único do cliente
  - `name` (text) - Nome do cliente
  - `email` (text) - Email do cliente
  - `phone` (text, nullable) - Telefone do cliente
  - `address` (text, nullable) - Endereço do cliente
  - `created_at` (timestamptz) - Data de criação
  
  ### `orders`
  - `id` (serial, primary key) - ID único do pedido
  - `total` (numeric) - Valor total do pedido
  - `status` (text) - Status do pedido (pending, completed, cancelled)
  - `customer_id` (integer) - Referência ao cliente
  - `created_at` (timestamptz) - Data de criação do pedido
  
  ### `order_items`
  - `id` (serial, primary key) - ID único do item
  - `order_id` (integer) - Referência ao pedido
  - `product_id` (integer) - Referência ao produto
  - `product_name` (text) - Nome do produto (snapshot)
  - `quantity` (integer) - Quantidade do item
  - `price` (numeric) - Preço unitário no momento do pedido
  
  ## Segurança
  - RLS habilitado em todas as tabelas
  - Políticas restritivas para acesso autenticado
  - Políticas públicas para leitura (apenas para demonstração)

  ## Notas Importantes
  - Todas as tabelas possuem valores padrão apropriados
  - Foreign keys com CASCADE para manter integridade
  - Índices criados para melhor performance
*/

-- Criar tabela de produtos
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Criar tabela de clientes
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Criar tabela de pedidos
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  total NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Criar tabela de itens do pedido
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0)
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Habilitar Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso público para leitura (para demonstração/testes)
CREATE POLICY "Permitir leitura pública de produtos"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Permitir leitura pública de clientes"
  ON customers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Permitir leitura pública de pedidos"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Permitir leitura pública de itens"
  ON order_items FOR SELECT
  TO anon, authenticated
  USING (true);

-- Políticas de escrita para usuários autenticados
CREATE POLICY "Permitir inserção de pedidos para autenticados"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Permitir atualização de pedidos para autenticados"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Permitir exclusão de pedidos para autenticados"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Permitir inserção de itens para autenticados"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Permitir atualização de itens para autenticados"
  ON order_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Permitir exclusão de itens para autenticados"
  ON order_items FOR DELETE
  TO authenticated
  USING (true);
