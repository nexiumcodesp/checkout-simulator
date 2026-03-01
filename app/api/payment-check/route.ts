import { NextRequest, NextResponse } from "next/server";
import { findTransaction } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.handle || !body.order_nsu || !body.transaction_nsu || !body.slug) {
      return NextResponse.json(
        { success: false, error: "Handle, order_nsu, transaction_nsu e slug são obrigatórios" },
        { status: 400 }
      );
    }

    const transaction = findTransaction(body.slug, body.order_nsu, body.transaction_nsu);

    if (!transaction) {
      return NextResponse.json(
        { success: false, error: "Transação não encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      paid: transaction.paid,
      amount: transaction.amount,
      paid_amount: transaction.paid_amount,
      installments: transaction.installments,
      capture_method: transaction.capture_method,
    });
  } catch (error) {
    console.error("Error checking payment:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
