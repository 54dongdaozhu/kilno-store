import { NextResponse } from "next/server";
import { db, type OrderRow } from "@/lib/supabase";
import { sendShippingNotification } from "@/lib/email";
import { orderNumber } from "@/lib/orders";
import { paypalFetch } from "@/lib/paypal";

export const runtime = "edge";

/**
 * Mark an order shipped and email the customer tracking info.
 *
 * curl -X POST https://YOUR_DOMAIN/api/admin/ship \
 *   -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
 *   -d '{"paypalOrderId":"5O190127TN364715T","carrier":"USPS","trackingNumber":"9400...","trackingUrl":"https://..."}'
 */
export async function POST(req: Request) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || token === "change_me" || req.headers.get("authorization") !== `Bearer ${token}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { paypalOrderId, carrier, trackingNumber, trackingUrl } = (await req.json()) as Record<string, string>;
  if (!paypalOrderId || !carrier || !trackingNumber) {
    return NextResponse.json({ error: "paypalOrderId, carrier, trackingNumber required" }, { status: 400 });
  }

  const { data: order, error } = await db()
    .from("orders")
    .update({
      status: "shipped",
      tracking_carrier: carrier,
      tracking_number: trackingNumber,
      tracking_url: trackingUrl ?? null,
      shipped_at: new Date().toISOString(),
    })
    .eq("paypal_order_id", paypalOrderId)
    .in("status", ["paid", "shipped"])
    .select()
    .single<OrderRow>();
  if (error || !order) return NextResponse.json({ error: "Paid order not found" }, { status: 404 });

  // Push tracking to PayPal too (helps with seller protection). Best-effort.
  if (order.paypal_capture_id) {
    await paypalFetch(`/v2/checkout/orders/${paypalOrderId}/track`, {
      method: "POST",
      body: {
        capture_id: order.paypal_capture_id,
        tracking_number: trackingNumber,
        carrier: carrier.toUpperCase().replace(/\s+/g, "_"),
        notify_payer: false,
      },
    }).catch((e) => console.error("PayPal tracking push failed", e));
  }

  if (order.email) {
    await sendShippingNotification(order.email, {
      customerName: order.customer_name ?? "",
      orderNumber: orderNumber(order.paypal_order_id),
      carrier,
      trackingNumber,
      trackingUrl,
    });
    await db().from("orders").update({ shipping_email_sent_at: new Date().toISOString() }).eq("id", order.id);
  }

  return NextResponse.json({ ok: true, order: order.id });
}
