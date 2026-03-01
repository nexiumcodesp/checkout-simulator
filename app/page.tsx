"use client";

import { useState } from "react";

interface ApiResponse {
  status: number;
  body: string;
  time: number;
}

function ApiTester({
  id,
  title,
  method,
  endpoint,
  defaultBody,
  curlExample,
  description,
}: {
  id: string;
  title: string;
  method: string;
  endpoint: string;
  defaultBody: string;
  curlExample: string;
  description: string;
}) {
  const [body, setBody] = useState(defaultBody);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTry = async () => {
    setLoading(true);
    setResponse(null);
    const start = Date.now();
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body,
      });
      const data = await res.json();
      setResponse({
        status: res.status,
        body: JSON.stringify(data, null, 2),
        time: Date.now() - start,
      });
    } catch (err) {
      setResponse({
        status: 0,
        body: `Error: ${err instanceof Error ? err.message : "Request failed"}`,
        time: Date.now() - start,
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlExample);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id={id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase">
            {method}
          </span>
          <code className="text-sm text-gray-600 font-mono">{endpoint}</code>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mt-3">{title}</h3>
        <p className="text-gray-500 mt-1">{description}</p>
      </div>

      <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">cURL</h4>
            <button
              onClick={copyToClipboard}
              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copiado!
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copiar
                </>
              )}
            </button>
          </div>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
            {curlExample}
          </pre>

          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mt-6 mb-3">
            Request Body
          </h4>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={12}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
            spellCheck={false}
          />
          <button
            onClick={handleTry}
            disabled={loading}
            className="mt-4 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all disabled:from-gray-400 disabled:to-gray-400 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Executar
              </>
            )}
          </button>
        </div>

        <div className="p-6">
          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Response</h4>
          {response ? (
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                    response.status >= 200 && response.status < 300
                      ? "bg-green-100 text-green-700"
                      : response.status >= 400
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {response.status}
                </span>
                <span className="text-xs text-gray-500">{response.time}ms</span>
              </div>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-96 overflow-y-auto">
                {response.body}
              </pre>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-8 text-center">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-400 text-sm">Clique em &quot;Executar&quot; para ver a resposta</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const createCheckoutBody = JSON.stringify(
    {
      handle: "minha-loja",
      items: [
        {
          quantity: 1,
          price: 1000,
          description: "Produto Exemplo",
        },
        {
          quantity: 2,
          price: 500,
          description: "Outro Produto",
        },
      ],
      order_nsu: "pedido-123",
      redirect_url: "https://seusite.com/sucesso",
      customer: {
        name: "João Silva",
        email: "joao@email.com",
        phone_number: "+5511999887766",
      },
    },
    null,
    2
  );

  const paymentCheckBody = JSON.stringify(
    {
      handle: "minha-loja",
      order_nsu: "pedido-123",
      transaction_nsu: "uuid-da-transacao",
      slug: "codigo-do-checkout",
    },
    null,
    2
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>

        <nav className="relative z-10 max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-2xl">∞</span>
            </div>
            <span className="text-white font-bold text-xl">InfinityPay</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#endpoints" className="text-white/80 hover:text-white text-sm transition-colors">
              API Docs
            </a>
            <a href="#create-checkout" className="text-white/80 hover:text-white text-sm transition-colors">
              Try it
            </a>
          </div>
        </nav>

        <div className="relative z-10 max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-white/90 text-sm">Sandbox Environment</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Checkout Simulator<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">
              API de Pagamentos
            </span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Simule integrações de checkout de forma rápida e segura. Teste endpoints,
            valide fluxos de pagamento e integre sem complicações.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#create-checkout"
              className="px-8 py-4 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg shadow-blue-900/20"
            >
              Testar API →
            </a>
            <a
              href="#endpoints"
              className="px-8 py-4 bg-white/10 backdrop-blur border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all"
            >
              Ver Documentação
            </a>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">API Rápida</h3>
            <p className="text-gray-500">Crie links de checkout e processe pagamentos simulados em milissegundos.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Sandbox Seguro</h3>
            <p className="text-gray-500">Ambiente de simulação completo sem transações reais. Teste à vontade.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Try It Live</h3>
            <p className="text-gray-500">Teste os endpoints diretamente nesta página, como um Swagger interativo.</p>
          </div>
        </div>
      </section>

      {/* Endpoints Overview */}
      <section id="endpoints" className="max-w-6xl mx-auto px-4 pb-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-800 mb-4">Endpoints da API</h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Dois endpoints simples para criar checkouts e verificar pagamentos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <a href="#create-checkout" className="block bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group">
            <div className="flex items-center gap-3 mb-3">
              <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">POST</span>
              <code className="text-sm text-gray-600 font-mono">/api/create-checkout-link</code>
            </div>
            <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">Criar Checkout</h3>
            <p className="text-sm text-gray-500 mt-1">Cria um link de checkout para pagamento e retorna a URL.</p>
          </a>

          <a href="#payment-check" className="block bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group">
            <div className="flex items-center gap-3 mb-3">
              <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">POST</span>
              <code className="text-sm text-gray-600 font-mono">/api/payment-check</code>
            </div>
            <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">Verificar Pagamento</h3>
            <p className="text-sm text-gray-500 mt-1">Consulta o status de uma transação por seus identificadores.</p>
          </a>
        </div>
      </section>

      {/* Interactive API Testers */}
      <section className="max-w-6xl mx-auto px-4 pb-20 space-y-10">
        <ApiTester
          id="create-checkout"
          title="Criar Link de Checkout"
          method="POST"
          endpoint="/api/create-checkout-link"
          description="Cria um novo checkout com itens, dados do cliente e URL de redirecionamento. Retorna o link do checkout."
          defaultBody={createCheckoutBody}
          curlExample={`curl -X POST ${baseUrl}/api/create-checkout-link \\
  -H "Content-Type: application/json" \\
  -d '{
    "handle": "minha-loja",
    "items": [
      {
        "quantity": 1,
        "price": 1000,
        "description": "Produto Exemplo"
      }
    ],
    "order_nsu": "pedido-123",
    "redirect_url": "https://seusite.com/sucesso",
    "customer": {
      "name": "João Silva",
      "email": "joao@email.com",
      "phone_number": "+5511999887766"
    }
  }'`}
        />

        <ApiTester
          id="payment-check"
          title="Verificar Status do Pagamento"
          method="POST"
          endpoint="/api/payment-check"
          description="Verifica o status de pagamento de uma transação usando os identificadores retornados no redirecionamento."
          defaultBody={paymentCheckBody}
          curlExample={`curl -X POST ${baseUrl}/api/payment-check \\
  -H "Content-Type: application/json" \\
  -d '{
    "handle": "minha-loja",
    "order_nsu": "pedido-123",
    "transaction_nsu": "uuid-da-transacao",
    "slug": "codigo-do-checkout"
  }'`}
        />
      </section>

      {/* Parameters Reference */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800">Campos Obrigatórios</h3>
            </div>
            <div className="space-y-3">
              {[
                { field: "handle", desc: "Seu identificador (InfiniteTag)" },
                { field: "items", desc: "Lista de itens (mínimo 1)" },
                { field: "items[].quantity", desc: "Quantidade do item" },
                { field: "items[].price", desc: "Preço em centavos" },
                { field: "items[].description", desc: "Descrição do item" },
              ].map((item) => (
                <div key={item.field} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <code className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-md font-mono whitespace-nowrap">
                    {item.field}
                  </code>
                  <span className="text-sm text-gray-600">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800">Campos Opcionais</h3>
            </div>
            <div className="space-y-3">
              {[
                { field: "order_nsu", desc: "Identificador do pedido (auto-gerado se omitido)" },
                { field: "redirect_url", desc: "URL de redirecionamento após pagamento" },
                { field: "webhook_url", desc: "URL para notificação de pagamento" },
                { field: "customer", desc: "Dados do cliente (name, email, phone_number)" },
                { field: "address", desc: "Endereço de entrega (cep, street, etc.)" },
              ].map((item) => (
                <div key={item.field} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <code className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md font-mono whitespace-nowrap">
                    {item.field}
                  </code>
                  <span className="text-sm text-gray-600">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-8 border border-amber-200">
          <h3 className="text-lg font-bold text-amber-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Parâmetros da URL de Redirecionamento
          </h3>
          <p className="text-amber-700 mb-4">
            Após o pagamento, o cliente é redirecionado para a <code className="bg-amber-100 px-1 rounded">redirect_url</code> com os seguintes query parameters:
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { param: "receipt_url", desc: "Link do comprovante" },
              { param: "order_nsu", desc: "Número do pedido" },
              { param: "slug", desc: "Código do checkout" },
              { param: "capture_method", desc: "Método (pix ou credit_card)" },
              { param: "transaction_nsu", desc: "ID da transação" },
            ].map((item) => (
              <div key={item.param} className="flex items-center gap-2">
                <code className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-md font-mono">
                  {item.param}
                </code>
                <span className="text-sm text-amber-700">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            InfinityPay Checkout Simulator • Ambiente de Sandbox para Desenvolvimento
          </p>
        </div>
      </footer>
    </div>
  );
}
