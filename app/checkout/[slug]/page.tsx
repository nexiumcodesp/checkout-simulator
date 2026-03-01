"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";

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

export default function CheckoutPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "credit_card">("pix");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const loadCheckout = useCallback(async () => {
    try {
      const res = await fetch(`/api/checkout/${slug}`);
      const data = await res.json();
      if (data.success) {
        setCheckout(data.checkout);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadCheckout();
  }, [loadCheckout]);

  const calculateTotal = () => {
    if (!checkout) return 0;
    return checkout.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handlePayment = async () => {
    if (!checkout) return;
    setProcessing(true);

    const res = await fetch(`/api/checkout/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_method: paymentMethod }),
    });

    const data = await res.json();

    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      if (checkout.redirect_url && data.success) {
        const redirectUrl = new URL(checkout.redirect_url);
        redirectUrl.searchParams.set("receipt_url", data.receipt_url);
        redirectUrl.searchParams.set("order_nsu", data.order_nsu);
        redirectUrl.searchParams.set("slug", data.slug);
        redirectUrl.searchParams.set("capture_method", data.capture_method);
        redirectUrl.searchParams.set("transaction_nsu", data.transaction_nsu);

        setTimeout(() => {
          window.location.href = redirectUrl.toString();
        }, 2000);
      }
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Carregando checkout...</p>
        </div>
      </div>
    );
  }

  if (!checkout) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Checkout não encontrado</h2>
          <p className="text-gray-500">O link de pagamento é inválido ou expirou.</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Pagamento Confirmado!</h2>
          <p className="text-gray-600">
            {checkout.redirect_url ? "Redirecionando..." : "Pagamento realizado com sucesso."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">∞</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Checkout</h1>
              <p className="text-sm text-gray-500">@{checkout.handle}</p>
            </div>
          </div>

          {checkout.customer && (
            <div className="mb-4 pb-4 border-b">
              <h3 className="font-semibold text-gray-700 mb-2">Dados do Cliente</h3>
              {checkout.customer.name && <p className="text-sm text-gray-600">{checkout.customer.name}</p>}
              {checkout.customer.email && <p className="text-sm text-gray-600">{checkout.customer.email}</p>}
            </div>
          )}

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-3">Itens do Pedido</h3>
            {checkout.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-3 border-b last:border-0">
                <div>
                  <p className="text-gray-800 font-medium">{item.description}</p>
                  <p className="text-sm text-gray-500">Qtd: {item.quantity}</p>
                </div>
                <p className="font-semibold text-gray-800">
                  R$ {((item.price * item.quantity) / 100).toFixed(2)}
                </p>
              </div>
            ))}
            <div className="flex justify-between items-center py-4 mt-2 bg-gray-50 rounded-lg px-4 -mx-1">
              <p className="text-lg font-bold text-gray-800">Total</p>
              <p className="text-lg font-bold text-blue-600">
                R$ {(calculateTotal() / 100).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-3">Forma de Pagamento</h3>
            <div className="space-y-3">
              <button
                onClick={() => setPaymentMethod("pix")}
                className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all ${
                  paymentMethod === "pix"
                    ? "border-blue-500 bg-blue-50 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === "pix" ? "border-blue-500" : "border-gray-300"
                }`}>
                  {paymentMethod === "pix" && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                </div>
                <span className="font-semibold">PIX</span>
                <span className="text-xs text-green-600 ml-auto">Instantâneo</span>
              </button>
              <button
                onClick={() => setPaymentMethod("credit_card")}
                className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all ${
                  paymentMethod === "credit_card"
                    ? "border-blue-500 bg-blue-50 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === "credit_card" ? "border-blue-500" : "border-gray-300"
                }`}>
                  {paymentMethod === "credit_card" && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                </div>
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <span className="font-semibold">Cartão de Crédito</span>
              </button>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all disabled:from-gray-400 disabled:to-gray-400 shadow-lg shadow-blue-600/25"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processando...
              </span>
            ) : (
              `Pagar R$ ${(calculateTotal() / 100).toFixed(2)}`
            )}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400">
          Simulação de pagamento • InfinityPay Checkout
        </p>
      </div>
    </div>
  );
}
