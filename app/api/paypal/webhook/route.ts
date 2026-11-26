import { NextResponse } from "next/server";
import { paypalFetch, verifyWebhookSignature } from "@/lib/paypal";
import { recordCapturedOrder } from "@/lib/orders";
import { db } from "@/lib/supabase";

export const runtime = "edge";

/**
 * PayPal webhook. Subscribe to:
 *   PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.PENDING, PAYMENT.CAPTURE.DENIED,
 *   PAYMENT.CAPTURE.REFUNDED, PAYMENT.CAPTURE.REVERSED
 */
export async function POST(req: Request) {
  const raw = await req.text();
  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  if (!(await verifyWebhookSignature(req.headers, event))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Idempotency: skip events we've already processed.
  const { error: dupErr } = await db()
    .from("webhook_events")
    .insert({ id: event.id, event_type: event.event_type, payload: event });
  if (dupErr?.code === "23505") return NextResponse.json({ received: true, duplicate: true });

  try {
    const r = event.resource ?? {};
    switch (event.event_type) {
      case "PAYMENT.CAPTURE.COMPLETED":
      case "PAYMENT.CAPTURE.PENDING": {
        const orderId = r.supplementary_data?.related_ids?.order_id;
        if (orderId) {
          const { ok, data } = await paypalFetch(`/v2/checkout/orders/${orderId}`);
          if (ok) await recordCapturedOrder(data);
        }
        break;
      }
      case "PAYMENT.CAPTURE.DENIED":
        await db().from("orders").update({ status: "denied" }).eq("paypal_capture_id", r.id);
        break;
      case "PAYMENT.CAPTURE.REFUNDED":
      case "PAYMENT.CAPTURE.REVERSED": {
        // resource is a refund; its "up" link points at the original capture
        const up: string | undefined = r.links?.find((l: any) => l.rel === "up")?.href;
        const captureId = up?.split("/").pop() ?? r.id;
        await db().from("orders").update({ status: "refunded" }).eq("paypal_capture_id", captureId);
        break;
      }
    }
  } catch (e) {
    console.error("Webhook handling failed", e);
    // Allow PayPal to retry
    await db().from("webhook_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
