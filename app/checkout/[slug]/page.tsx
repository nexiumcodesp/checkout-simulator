"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import type { CallbackDebug } from "@/app/api/checkout/[slug]/route";

interface CheckoutData {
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
  slug: string;
}

type PaymentStep = "select" | "credit_card_form" | "pix_qrcode" | "processing" | "success" | "error";

interface ConfirmedPayment {
  receipt_url: string;
  order_nsu: string;
  slug: string;
  capture_method: string;
  transaction_nsu: string;
  callback?: CallbackDebug | null;
}

export default function CheckoutPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "credit_card">("pix");
  const [step, setStep] = useState<PaymentStep>("select");
  const [pixCountdown, setPixCountdown] = useState(5);
  const [errorMessage, setErrorMessage] = useState("");
  const [payment, setPayment] = useState<ConfirmedPayment | null>(null);
  const [showCallbackDebug, setShowCallbackDebug] = useState(false);

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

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

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const redirectToSuccess = (data: ConfirmedPayment) => {
    if (checkout?.redirect_url) {
      const redirectUrl = new URL(checkout.redirect_url);
      redirectUrl.searchParams.set("receipt_url", data.receipt_url);
      redirectUrl.searchParams.set("order_nsu", data.order_nsu);
      redirectUrl.searchParams.set("slug", data.slug);
      redirectUrl.searchParams.set("capture_method", data.capture_method);
      redirectUrl.searchParams.set("transaction_nsu", data.transaction_nsu);
      window.location.href = redirectUrl.toString();
    }
  };

  const processPayment = useCallback(async (method: "pix" | "credit_card") => {
    setStep("processing");
    try {
      const res = await fetch(`/api/checkout/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_method: method, debug_callback: showCallbackDebug }),
      });
      const data = await res.json();

      if (data.success) {
        setPayment(data);
        setStep("success");
      } else {
        setErrorMessage(data.error || "Falha ao processar o pagamento.");
        setStep("error");
      }
    } catch {
      setErrorMessage("Erro de conexão. Tente novamente.");
      setStep("error");
    }
  }, [slug, showCallbackDebug]);

  useEffect(() => {
    if (step !== "pix_qrcode") return;

    setPixCountdown(5);
    const countdown = setInterval(() => setPixCountdown((seconds) => Math.max(0, seconds - 1)), 1000);
    const confirmation = setTimeout(() => void processPayment("pix"), 5000);

    return () => {
      clearInterval(countdown);
      clearTimeout(confirmation);
    };
  }, [step, processPayment]);

  const callback = payment?.callback;
  const callbackDebugger = showCallbackDebug && (
    <section aria-label="Debugger do callback" className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left text-sm text-gray-700">
      <h3 className="mb-2 font-semibold">Debugger do callback</h3>
      <p role="status">
        {callback?.status !== undefined && `HTTP ${callback.status}`}
        {callback?.error && <span className="block">{callback.error}</span>}
        {!callback && (checkout?.webhook_url && step === "processing"
          ? "Aguardando resposta do callback…"
          : "Nenhum callback configurado.")}
      </p>
      {callback && (
        <>
          <h4 className="mt-3 font-medium">Payload enviado</h4>
          <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-white p-3 text-xs">
            {JSON.stringify(callback.payload, null, 2)}
          </pre>
          {callback.body !== undefined && (
            <>
              <h4 className="mt-3 font-medium">Corpo da resposta</h4>
              <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-white p-3 text-xs">
                {callback.body || "Resposta sem corpo."}
              </pre>
            </>
          )}
        </>
      )}
    </section>
  );

  const isCardFormValid = cardNumber.replace(/\s/g, "").length >= 13 && cardExpiry.length >= 4 && cardCvv.length >= 3 && cardName.length >= 3;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Carregando checkout...</p>
        </div>
      </div>
    );
  }

  if (!checkout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md border border-gray-100">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Checkout não encontrado</h2>
          <p className="text-gray-500">O link de pagamento é inválido ou expirou.</p>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow-xl text-center w-full max-w-md border border-gray-100">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Pagamento Confirmado!</h2>
          <p className="text-gray-500 mb-4">
            Seu pagamento de <span className="font-semibold text-green-600">R$ {formatCurrency(calculateTotal())}</span> foi aprovado.
          </p>
          {callbackDebugger}
          {checkout.redirect_url && payment && (
            <button
              type="button"
              onClick={() => redirectToSuccess(payment)}
              className="mt-4 w-full rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
            >
              Continuar
            </button>
          )}
        </div>
      </div>
    );
  }

  if (step === "processing") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md border border-gray-100">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Processando pagamento...</h2>
          <p className="text-gray-500">Aguarde enquanto confirmamos sua transação.</p>
          {callbackDebugger}
        </div>
      </div>
    );
  }

  if (step === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md border border-gray-100">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Falha no pagamento</h2>
          <p className="text-gray-500 mb-6">{errorMessage}</p>
          <button
            onClick={() => { setStep("select"); setErrorMessage(""); }}
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (step === "pix_qrcode") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-white font-bold text-xl">∞</span>
                </div>
                <div>
                  <h1 className="text-white font-bold text-lg">Pagamento via PIX</h1>
                  <p className="text-green-100 text-sm">@{checkout.handle}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 mb-1">Valor do pagamento</p>
                <p className="text-3xl font-bold text-gray-800">R$ {formatCurrency(calculateTotal())}</p>
              </div>

              {/* QR Code */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6 flex flex-col items-center">
                <div className="bg-white p-4 rounded-xl shadow-sm mb-4">
                  <svg viewBox="0 0 200 200" className="w-48 h-48">
                    {/* Simulated QR code pattern */}
                    <rect width="200" height="200" fill="white" />
                    {/* Position detection patterns */}
                    <rect x="10" y="10" width="50" height="50" fill="black" />
                    <rect x="15" y="15" width="40" height="40" fill="white" />
                    <rect x="20" y="20" width="30" height="30" fill="black" />
                    <rect x="140" y="10" width="50" height="50" fill="black" />
                    <rect x="145" y="15" width="40" height="40" fill="white" />
                    <rect x="150" y="20" width="30" height="30" fill="black" />
                    <rect x="10" y="140" width="50" height="50" fill="black" />
                    <rect x="15" y="145" width="40" height="40" fill="white" />
                    <rect x="20" y="150" width="30" height="30" fill="black" />
                    {/* Data modules */}
                    {[70,80,90,100,110,120].map(x =>
                      [10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180].map(y => (
                        (x + y) % 30 < 15 ? <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" fill="black" /> : null
                      ))
                    )}
                    {[10,20,30,40,50,60,130,140,150,160,170,180].map(x =>
                      [70,80,90,100,110,120].map(y => (
                        (x * y) % 20 < 10 ? <rect key={`b${x}-${y}`} x={x} y={y} width="8" height="8" fill="black" /> : null
                      ))
                    )}
                    {[140,150,160,170,180].map(x =>
                      [140,150,160,170,180].map(y => (
                        (x + y) % 25 < 12 ? <rect key={`c${x}-${y}`} x={x} y={y} width="8" height="8" fill="black" /> : null
                      ))
                    )}
                  </svg>
                </div>
                <p className="text-xs text-gray-400 text-center">Escaneie o QR Code com o app do seu banco</p>
              </div>

              {/* Copy Pix code */}
              <div className="mb-6">
                <p className="text-xs text-gray-500 mb-2 font-medium">Código PIX Copia e Cola</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value="00020126580014br.gov.bcb.pix0136simulador-infinitepay-checkout520400005303986540"
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-gray-600 font-mono truncate"
                  />
                  <button
                    onClick={() => navigator.clipboard?.writeText("00020126580014br.gov.bcb.pix0136simulador-infinitepay-checkout520400005303986540")}
                    className="bg-green-600 text-white px-4 py-2.5 rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors whitespace-nowrap"
                  >
                    Copiar
                  </button>
                </div>
              </div>

              {/* Countdown */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-semibold text-amber-700">Aguardando pagamento...</p>
                </div>
                <p className="text-xs text-amber-600">
                  Confirmação automática em <span className="font-bold">{pixCountdown}s</span>
                </p>
              </div>

              <button
                onClick={() => { setStep("select"); setPixCountdown(5); }}
                className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
              >
                ← Voltar
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Ambiente de simulação • InfinitePay Checkout
          </p>
        </div>
      </div>
    );
  }

  if (step === "credit_card_form") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-white font-bold text-xl">∞</span>
                </div>
                <div>
                  <h1 className="text-white font-bold text-lg">Cartão de Crédito</h1>
                  <p className="text-indigo-100 text-sm">@{checkout.handle}</p>
                </div>
                <p className="ml-auto text-white font-bold text-lg">R$ {formatCurrency(calculateTotal())}</p>
              </div>
            </div>

            <div className="p-6">
              {/* Card Preview */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 mb-6 text-white shadow-lg">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-10 h-7 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-md" />
                  <svg className="w-8 h-8 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.5 12c0 1.38-.56 2.63-1.46 3.54-.91.9-2.16 1.46-3.54 1.46s-2.63-.56-3.54-1.46A4.99 4.99 0 017.5 12c0-1.38.56-2.63 1.46-3.54C9.87 7.56 11.12 7 12.5 7s2.63.56 3.54 1.46c.9.91 1.46 2.16 1.46 3.54z" />
                  </svg>
                </div>
                <p className="font-mono text-lg tracking-widest mb-4">
                  {cardNumber || "•••• •••• •••• ••••"}
                </p>
                <div className="flex justify-between">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase">Nome do titular</p>
                    <p className="text-sm font-medium">{cardName || "SEU NOME AQUI"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase">Validade</p>
                    <p className="text-sm font-medium">{cardExpiry || "MM/AA"}</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Número do Cartão</label>
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength={19}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome do Titular</label>
                  <input
                    type="text"
                    placeholder="Como está no cartão"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value.toUpperCase())}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Validade</label>
                    <input
                      type="text"
                      placeholder="MM/AA"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">CVV</label>
                    <input
                      type="text"
                      placeholder="000"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      maxLength={4}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => void processPayment("credit_card")}
                disabled={!isCardFormValid}
                className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/25"
              >
                Pagar R$ {formatCurrency(calculateTotal())}
              </button>

              <button
                onClick={() => setStep("select")}
                className="w-full mt-3 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
              >
                ← Voltar
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Ambiente de simulação • InfinitePay Checkout
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-white font-bold text-xl">∞</span>
              </div>
              <div>
                <h1 className="text-white font-bold text-lg">Checkout InfinitePay</h1>
                <p className="text-green-100 text-sm">@{checkout.handle}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Customer info */}
            {checkout.customer && (
              <div className="mb-5 pb-4 border-b border-gray-100">
                <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-2">Cliente</p>
                {checkout.customer.name && (
                  <p className="text-sm text-gray-700 font-medium">{checkout.customer.name}</p>
                )}
                {checkout.customer.email && (
                  <p className="text-sm text-gray-500">{checkout.customer.email}</p>
                )}
                {checkout.customer.phone_number && (
                  <p className="text-sm text-gray-500">{checkout.customer.phone_number}</p>
                )}
              </div>
            )}

            {/* Order items */}
            <div className="mb-5">
              <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-3">Resumo do pedido</p>
              <div className="space-y-0">
                {checkout.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-bold text-gray-500">
                        {item.quantity}x
                      </div>
                      <p className="text-sm text-gray-700 font-medium">{item.description}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">
                      R$ {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center py-4 mt-3 bg-green-50 rounded-xl px-4">
                <p className="text-base font-bold text-gray-800">Total</p>
                <p className="text-xl font-bold text-green-600">
                  R$ {formatCurrency(calculateTotal())}
                </p>
              </div>
            </div>

            {/* Payment methods */}
            <div className="mb-6">
              <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-3">Forma de pagamento</p>
              <div className="space-y-3">
                <button
                  onClick={() => setPaymentMethod("pix")}
                  className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all ${
                    paymentMethod === "pix"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "pix" ? "border-green-500" : "border-gray-300"
                  }`}>
                    {paymentMethod === "pix" && <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />}
                  </div>
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                    <path d="M13.1 18.6l4.3-4.3c.8-.8.8-2 0-2.8l-4.3-4.3c-.4-.4-.9-.5-1.4-.5h-.1c-.5 0-1 .2-1.4.5L6 11.5c-.8.8-.8 2 0 2.8l4.3 4.3c.4.4.9.6 1.4.6.5 0 1-.2 1.4-.6z" stroke="#32BCAD" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <div className="text-left">
                    <span className="font-semibold text-gray-800 block text-sm">PIX</span>
                    <span className="text-xs text-gray-500">Pagamento instantâneo</span>
                  </div>
                  <span className="text-xs font-semibold text-green-600 ml-auto bg-green-100 px-2 py-1 rounded-full">Instantâneo</span>
                </button>

                <button
                  onClick={() => setPaymentMethod("credit_card")}
                  className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all ${
                    paymentMethod === "credit_card"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "credit_card" ? "border-green-500" : "border-gray-300"
                  }`}>
                    {paymentMethod === "credit_card" && <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />}
                  </div>
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <div className="text-left">
                    <span className="font-semibold text-gray-800 block text-sm">Cartão de Crédito</span>
                    <span className="text-xs text-gray-500">Visa, Mastercard, Elo</span>
                  </div>
                </button>
              </div>
            </div>

            <label className="mb-4 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showCallbackDebug}
                onChange={(event) => setShowCallbackDebug(event.target.checked)}
                className="h-4 w-4 accent-green-600"
              />
              Exibir debugger do callback
            </label>

            {/* Continue button */}
            <button
              onClick={() => setStep(paymentMethod === "pix" ? "pix_qrcode" : "credit_card_form")}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-600/25 text-base"
            >
              Continuar com {paymentMethod === "pix" ? "PIX" : "Cartão de Crédito"}
            </button>

            {/* Security badge */}
            <div className="flex items-center justify-center gap-2 mt-5 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-xs">Pagamento seguro e criptografado</span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Ambiente de simulação • InfinitePay Checkout
        </p>
      </div>
    </div>
  );
}
