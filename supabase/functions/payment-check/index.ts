import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface PaymentCheckRequest {
  handle: string;
  order_nsu: string;
  transaction_nsu: string;
  slug: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!
    );

    const body: PaymentCheckRequest = await req.json();

    if (!body.handle || !body.order_nsu || !body.transaction_nsu || !body.slug) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Handle, order_nsu, transaction_nsu e slug são obrigatórios"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: transaction, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("slug", body.slug)
      .eq("order_nsu", body.order_nsu)
      .eq("transaction_nsu", body.transaction_nsu)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!transaction) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Transação não encontrada"
        }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        paid: transaction.paid,
        amount: transaction.amount,
        paid_amount: transaction.paid_amount,
        installments: transaction.installments,
        capture_method: transaction.capture_method
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
