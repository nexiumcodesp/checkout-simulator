/*
  # Create Infinity Pay Checkout Tables

  1. New Tables
    - `checkouts`
      - `id` (uuid, primary key)
      - `handle` (text) - InfiniteTag do vendedor
      - `order_nsu` (text) - Identificador do pedido
      - `items` (jsonb) - Lista de itens do pedido
      - `redirect_url` (text, nullable) - URL de redirecionamento após pagamento
      - `webhook_url` (text, nullable) - URL do webhook
      - `customer` (jsonb, nullable) - Dados do cliente
      - `address` (jsonb, nullable) - Endereço de entrega
      - `slug` (text, unique) - Código único do checkout
      - `created_at` (timestamptz) - Data de criação

    - `transactions`
      - `id` (uuid, primary key)
      - `checkout_id` (uuid, foreign key) - Referência ao checkout
      - `transaction_nsu` (uuid) - NSU único da transação
      - `slug` (text) - Slug do checkout
      - `order_nsu` (text) - NSU do pedido
      - `paid` (boolean) - Status de pagamento
      - `amount` (integer) - Valor total em centavos
      - `paid_amount` (integer) - Valor pago em centavos
      - `installments` (integer) - Número de parcelas
      - `capture_method` (text) - Método de captura (pix, credit_card)
      - `receipt_url` (text) - URL do comprovante
      - `created_at` (timestamptz) - Data de criação
      - `paid_at` (timestamptz, nullable) - Data do pagamento

  2. Security
    - Enable RLS on both tables
    - Add policies for public access (já que é uma API pública simulada)
*/

CREATE TABLE IF NOT EXISTS checkouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  handle text NOT NULL,
  order_nsu text NOT NULL,
  items jsonb NOT NULL,
  redirect_url text,
  webhook_url text,
  customer jsonb,
  address jsonb,
  slug text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checkout_id uuid REFERENCES checkouts(id) ON DELETE CASCADE,
  transaction_nsu uuid NOT NULL DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  order_nsu text NOT NULL,
  paid boolean DEFAULT false,
  amount integer NOT NULL,
  paid_amount integer NOT NULL,
  installments integer DEFAULT 1,
  capture_method text NOT NULL,
  receipt_url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  paid_at timestamptz
);

ALTER TABLE checkouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to checkouts"
  ON checkouts FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access to checkouts"
  ON checkouts FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to transactions"
  ON transactions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access to transactions"
  ON transactions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access to transactions"
  ON transactions FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);