import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CreditCard, Check } from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface CheckoutData {
  handle: string;
  order_nsu: string;
  items: Array<{
    quantity: number;
    price: number;
    description: string;
  }>;
  redirect_url?: string;
  customer?: {
    name?: string;
    email?: string;
    phone_number?: string;
  };
  slug: string;
}

export default function Checkout() {
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card'>('pix');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const slug = window.location.pathname.split('/checkout/')[1];

  useEffect(() => {
    loadCheckout();
  }, []);

  const loadCheckout = async () => {
    const { data, error } = await supabase
      .from('checkouts')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      setLoading(false);
      return;
    }

    setCheckout(data as CheckoutData);
    setLoading(false);
  };

  const calculateTotal = () => {
    if (!checkout) return 0;
    return checkout.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handlePayment = async () => {
    if (!checkout) return;

    setProcessing(true);

    const total = calculateTotal();
    const transactionNsu = crypto.randomUUID();
    const receiptUrl = `https://comprovante.infinitepay.io/${transactionNsu}`;

    await supabase.from('transactions').insert({
      checkout_id: (await supabase.from('checkouts').select('id').eq('slug', slug).single()).data?.id,
      transaction_nsu: transactionNsu,
      slug: checkout.slug,
      order_nsu: checkout.order_nsu,
      paid: true,
      amount: total,
      paid_amount: total,
      installments: 1,
      capture_method: paymentMethod,
      receipt_url: receiptUrl,
      paid_at: new Date().toISOString(),
    });

    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      if (checkout.redirect_url) {
        const redirectUrl = new URL(checkout.redirect_url);
        redirectUrl.searchParams.set('receipt_url', receiptUrl);
        redirectUrl.searchParams.set('order_nsu', checkout.order_nsu);
        redirectUrl.searchParams.set('slug', checkout.slug);
        redirectUrl.searchParams.set('capture_method', paymentMethod);
        redirectUrl.searchParams.set('transaction_nsu', transactionNsu);

        setTimeout(() => {
          window.location.href = redirectUrl.toString();
        }, 2000);
      }
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Carregando checkout...</p>
      </div>
    );
  }

  if (!checkout) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Checkout não encontrado</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Pagamento Confirmado!</h2>
          <p className="text-gray-600">Redirecionando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Checkout - @{checkout.handle}</h1>

          {checkout.customer && (
            <div className="mb-4 pb-4 border-b">
              <h3 className="font-semibold text-gray-700 mb-2">Dados do Cliente</h3>
              <p className="text-sm text-gray-600">{checkout.customer.name}</p>
              <p className="text-sm text-gray-600">{checkout.customer.email}</p>
            </div>
          )}

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-3">Itens do Pedido</h3>
            {checkout.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b">
                <div>
                  <p className="text-gray-800">{item.description}</p>
                  <p className="text-sm text-gray-500">Qtd: {item.quantity}</p>
                </div>
                <p className="font-semibold text-gray-800">
                  R$ {((item.price * item.quantity) / 100).toFixed(2)}
                </p>
              </div>
            ))}
            <div className="flex justify-between items-center py-3 mt-2">
              <p className="text-lg font-bold text-gray-800">Total</p>
              <p className="text-lg font-bold text-gray-800">
                R$ {(calculateTotal() / 100).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-3">Forma de Pagamento</h3>
            <div className="space-y-3">
              <button
                onClick={() => setPaymentMethod('pix')}
                className={`w-full p-4 border-2 rounded-lg flex items-center gap-3 transition ${
                  paymentMethod === 'pix' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
              >
                <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center">
                  {paymentMethod === 'pix' && <div className="w-3 h-3 bg-blue-500 rounded-full" />}
                </div>
                <span className="font-semibold">PIX</span>
              </button>
              <button
                onClick={() => setPaymentMethod('credit_card')}
                className={`w-full p-4 border-2 rounded-lg flex items-center gap-3 transition ${
                  paymentMethod === 'credit_card' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
              >
                <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center">
                  {paymentMethod === 'credit_card' && <div className="w-3 h-3 bg-blue-500 rounded-full" />}
                </div>
                <CreditCard className="w-5 h-5" />
                <span className="font-semibold">Cartão de Crédito</span>
              </button>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {processing ? 'Processando...' : 'Confirmar Pagamento'}
          </button>
        </div>
      </div>
    </div>
  );
}
