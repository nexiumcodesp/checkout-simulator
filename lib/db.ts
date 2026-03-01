import { randomUUID } from "crypto";

export interface Checkout {
  id: string;
  handle: string;
  order_nsu: string;
  items: Array<{
    quantity: number;
    price: number;
    description: string;
  }>;
  redirect_url?: string;
  webhook_url?: string;
  customer?: {
    name?: string;
    email?: string;
    phone_number?: string;
  };
  address?: {
    cep?: string;
    street?: string;
    neighborhood?: string;
    number?: string;
    complement?: string;
  };
  slug: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  checkout_id: string;
  transaction_nsu: string;
  slug: string;
  order_nsu: string;
  paid: boolean;
  amount: number;
  paid_amount: number;
  installments: number;
  capture_method: string;
  receipt_url: string;
  created_at: string;
  paid_at?: string;
}

const globalForDb = globalThis as unknown as {
  checkouts: Map<string, Checkout>;
  transactions: Map<string, Transaction>;
};

if (!globalForDb.checkouts) {
  globalForDb.checkouts = new Map();
}
if (!globalForDb.transactions) {
  globalForDb.transactions = new Map();
}

const checkouts = globalForDb.checkouts;
const transactions = globalForDb.transactions;

export function createCheckout(data: Omit<Checkout, "id" | "created_at">): Checkout {
  const checkout: Checkout = {
    ...data,
    id: randomUUID(),
    created_at: new Date().toISOString(),
  };
  checkouts.set(checkout.slug, checkout);
  return checkout;
}

export function getCheckoutBySlug(slug: string): Checkout | undefined {
  return checkouts.get(slug);
}

export function createTransaction(data: Omit<Transaction, "id" | "created_at">): Transaction {
  const transaction: Transaction = {
    ...data,
    id: randomUUID(),
    created_at: new Date().toISOString(),
  };
  transactions.set(transaction.transaction_nsu, transaction);
  return transaction;
}

export function findTransaction(slug: string, order_nsu: string, transaction_nsu: string): Transaction | undefined {
  const tx = transactions.get(transaction_nsu);
  if (tx && tx.slug === slug && tx.order_nsu === order_nsu) {
    return tx;
  }
  return undefined;
}
