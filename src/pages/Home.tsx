import { Code } from 'lucide-react';

export default function Home() {
  const apiUrl = import.meta.env.VITE_SUPABASE_URL;
  const createCheckoutUrl = `${apiUrl}/functions/v1/create-checkout-link`;
  const paymentCheckUrl = `${apiUrl}/functions/v1/payment-check`;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Infinity Pay - Simulador</h1>
          <p className="text-gray-600">API simulada para integração de checkout de pagamento</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Code className="w-6 h-6" />
            Como Integrar
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">1. Criar Link de Checkout</h3>
              <p className="text-gray-600 mb-3">Endpoint: POST {createCheckoutUrl}</p>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                <pre className="text-sm">{`fetch('${createCheckoutUrl}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    handle: 'seu-handle',
    items: [
      {
        quantity: 1,
        price: 1000,
        description: 'Produto Exemplo'
      }
    ],
    order_nsu: 'pedido-123',
    redirect_url: 'https://seusite.com/sucesso',
    customer: {
      name: 'João Silva',
      email: 'joao@email.com',
      phone_number: '+5511999887766'
    }
  })
})
.then(res => res.json())
.then(data => {
  console.log('Link do checkout:', data.checkout_url);
  window.location.href = data.checkout_url;
});`}</pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">2. Verificar Status do Pagamento</h3>
              <p className="text-gray-600 mb-3">Endpoint: POST {paymentCheckUrl}</p>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                <pre className="text-sm">{`fetch('${paymentCheckUrl}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    handle: 'seu-handle',
    order_nsu: 'pedido-123',
    transaction_nsu: 'uuid-da-transacao',
    slug: 'codigo-do-checkout'
  })
})
.then(res => res.json())
.then(data => {
  console.log('Status:', data.paid ? 'Pago' : 'Pendente');
});`}</pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">3. Parâmetros da URL de Redirecionamento</h3>
              <p className="text-gray-600 mb-2">Após o pagamento, o cliente é redirecionado com:</p>
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                <li><span className="font-mono text-sm">receipt_url</span> - Link do comprovante</li>
                <li><span className="font-mono text-sm">order_nsu</span> - Número do pedido</li>
                <li><span className="font-mono text-sm">slug</span> - Código do checkout</li>
                <li><span className="font-mono text-sm">capture_method</span> - Método de pagamento (pix ou credit_card)</li>
                <li><span className="font-mono text-sm">transaction_nsu</span> - ID da transação</li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Campos Obrigatórios</h3>
              <ul className="list-disc list-inside text-blue-700 space-y-1 text-sm">
                <li><span className="font-mono">handle</span> - Seu identificador (InfiniteTag)</li>
                <li><span className="font-mono">items</span> - Lista de itens (mínimo 1)</li>
                <li><span className="font-mono">items[].quantity</span> - Quantidade do item</li>
                <li><span className="font-mono">items[].price</span> - Preço em centavos</li>
                <li><span className="font-mono">items[].description</span> - Descrição do item</li>
              </ul>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-800 mb-2">Campos Opcionais</h3>
              <ul className="list-disc list-inside text-green-700 space-y-1 text-sm">
                <li><span className="font-mono">order_nsu</span> - Identificador do pedido (gerado automaticamente se omitido)</li>
                <li><span className="font-mono">redirect_url</span> - URL de redirecionamento após pagamento</li>
                <li><span className="font-mono">webhook_url</span> - URL para notificação de pagamento</li>
                <li><span className="font-mono">customer</span> - Dados do cliente (name, email, phone_number)</li>
                <li><span className="font-mono">address</span> - Endereço de entrega</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
