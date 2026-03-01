import { NextRequest, NextResponse } from "next/server";
import { getCheckoutBySlug, createTransaction } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const checkout = getCheckoutBySlug(slug);

  if (!checkout) {
    return NextResponse.json(
      { success: false, error: "Checkout não encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, checkout });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const checkout = getCheckoutBySlug(slug);

    if (!checkout) {
      return NextResponse.json(
        { success: false, error: "Checkout não encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { payment_method } = body;

    const total = checkout.items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );
    const transactionNsu = crypto.randomUUID();
    const receiptUrl = `https://comprovante.infinitepay.io/${transactionNsu}`;

    createTransaction({
      checkout_id: checkout.id,
      transaction_nsu: transactionNsu,
      slug: checkout.slug,
      order_nsu: checkout.order_nsu,
      paid: true,
      amount: total,
      paid_amount: total,
      installments: 1,
      capture_method: payment_method || "pix",
      receipt_url: receiptUrl,
      paid_at: new Date().toISOString(),
    });

    if (checkout.webhook_url) {
      try {
        await fetch(checkout.webhook_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            invoice_slug: checkout.slug,
            amount: total,
            paid_amount: total,
            installments: 1,
            capture_method: payment_method || "pix",
            transaction_nsu: transactionNsu,
            order_nsu: checkout.order_nsu,
            receipt_url: receiptUrl,
            items: checkout.items,
          }),
          signal: AbortSignal.timeout(5000),
        });
      } catch (webhookError) {
        console.error("Webhook call failed:", webhookError);
      }
    }

    return NextResponse.json({
      success: true,
      transaction_nsu: transactionNsu,
      receipt_url: receiptUrl,
      order_nsu: checkout.order_nsu,
      slug: checkout.slug,
      capture_method: payment_method || "pix",
      redirect_url: checkout.redirect_url,
    });
  } catch (error) {
    console.error("Error processing payment:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
