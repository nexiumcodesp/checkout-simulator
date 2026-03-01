import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CheckoutRequest {
  handle: string;
  items: Array<{
    quantity: number;
    price: number;
    description: string;
  }>;
  order_nsu?: string;
  redirect_url?: string;
  webhook_url?: string;
  customer?: {
    name?: string;
    email?: string;
    phone_number?: string;
  };
  address?: {
    cep?: string;
    street?: string;
    neighborhood?: string;
    number?: string;
    complement?: string;
  };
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

    const body: CheckoutRequest = await req.json();

    if (!body.handle || !body.items || body.items.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Handle e items são obrigatórios"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const slug = crypto.randomUUID().substring(0, 8);
    const orderNsu = body.order_nsu || crypto.randomUUID();

    const { data: checkout, error } = await supabase
      .from("checkouts")
      .insert({
        handle: body.handle,
        order_nsu: orderNsu,
        items: body.items,
        redirect_url: body.redirect_url,
        webhook_url: body.webhook_url,
        customer: body.customer,
        address: body.address,
        slug: slug,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    const checkoutUrl = `${req.headers.get("origin") || "http://localhost:5173"}/checkout/${slug}`;

    return new Response(
      JSON.stringify({
        success: true,
        checkout_url: checkoutUrl,
        slug: slug,
        order_nsu: orderNsu,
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
