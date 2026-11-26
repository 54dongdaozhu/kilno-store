import { NextResponse } from "next/server";
import { paypalFetch } from "@/lib/paypal";
import { PRODUCT, SHIPPING_FEE, getVariant } from "@/lib/product";

export const runtime = "edge";

/** Create a PayPal order. Amount is computed server-side from lib/product.ts. */
export async function POST(req: Request) {
  try {
    const { variantId, quantity } = (await req.json()) as { variantId?: string; quantity?: number };
    const variant = getVariant(String(variantId));
    const qty = Math.floor(Number(quantity));
    if (!variant || !Number.isFinite(qty) || qty < 1 || qty > PRODUCT.maxQty) {
      return NextResponse.json({ error: "Invalid product or quantity" }, { status: 400 });
    }

    const itemTotal = variant.price * qty;
    const total = itemTotal + SHIPPING_FEE;
    const cur = PRODUCT.currency;

    const { ok, data } = await paypalFetch("/v2/checkout/orders", {
      method: "POST",
      headers: { "PayPal-Request-Id": crypto.randomUUID() },
      body: {
        intent: "CAPTURE",
        purchase_units: [
          {
            description: `${PRODUCT.name} — ${variant.name}`.slice(0, 127),
            amount: {
              currency_code: cur,
              value: total.toFixed(2),
              breakdown: {
                item_total: { currency_code: cur, value: itemTotal.toFixed(2) },
                shipping: { currency_code: cur, value: SHIPPING_FEE.toFixed(2) },
              },
            },
            items: [
              {
                name: `${PRODUCT.name} — ${variant.name}`.slice(0, 127),
                sku: variant.sku,
                quantity: String(qty),
                unit_amount: { currency_code: cur, value: variant.price.toFixed(2) },
                category: "PHYSICAL_GOODS",
              },
            ],
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              brand_name: PRODUCT.brand,
              shipping_preference: "GET_FROM_FILE",
              user_action: "PAY_NOW",
            },
          },
        },
      },
    });

    if (!ok) {
      console.error("PayPal create order failed", data);
      return NextResponse.json({ error: "Could not create order" }, { status: 502 });
    }
    return NextResponse.json({ id: data.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
