import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createCheckout } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.handle || !body.items || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Handle e items são obrigatórios" },
        { status: 400 }
      );
    }

    const slug = randomUUID().substring(0, 8);
    const orderNsu = body.order_nsu || randomUUID();

    createCheckout({
      handle: body.handle,
      order_nsu: orderNsu,
      items: body.items,
      redirect_url: body.redirect_url,
      webhook_url: body.webhook_url,
      customer: body.customer,
      address: body.address,
      slug,
    });

    const origin = request.headers.get("origin") || request.headers.get("host") || "localhost:3000";
    const protocol = origin.startsWith("localhost") || origin.startsWith("127.") ? "http" : "https";
    const baseUrl = origin.startsWith("http") ? origin : `${protocol}://${origin}`;
    const checkoutUrl = `${baseUrl}/checkout/${slug}`;

    return NextResponse.json({
      success: true,
      checkout_url: checkoutUrl,
      slug,
      order_nsu: orderNsu,
    });
  } catch (error) {
    console.error("Error creating checkout:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
