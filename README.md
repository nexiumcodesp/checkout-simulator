## Checkout Simulator

Simulador de checkout construído parecido com os principais checkout do mercado brasileiro. Feito para você poder simular em ambinete de testes as compras do seu app enquanto você desenvolve.

## Funcionalidades

- **API de Checkout** — Criação de links de pagamento e verificação de transações
- **Banco de dados em memória** — Sem dependências externas, ideal para desenvolvimento e testes
- **Landing page moderna** — Documentação da API com exemplos em cURL
- **API Tester interativo** — Teste os endpoints diretamente na página (estilo Swagger)
- **Página de Checkout** — Simulação completa de pagamento (PIX e Cartão de Crédito)

## Começando

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/create-checkout-link` | Cria um link de checkout |
| POST | `/api/payment-check` | Verifica status do pagamento |
| GET | `/api/checkout/[slug]` | Busca dados de um checkout |
| POST | `/api/checkout/[slug]` | Processa pagamento de um checkout |

## Exemplo com cURL

```bash
curl -X POST http://localhost:3000/api/create-checkout-link \
  -H "Content-Type: application/json" \
  -d '{
    "handle": "minha-loja",
    "items": [{"quantity": 1, "price": 1000, "description": "Produto"}],
    "order_nsu": "pedido-123",
    "redirect_url": "https://seusite.com/sucesso"
  }'
```
