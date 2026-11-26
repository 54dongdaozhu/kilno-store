import { NextResponse } from "next/server";
import { paypalFetch } from "@/lib/paypal";
import { recordCapturedOrder } from "@/lib/orders";

export const runtime = "edge";

/** Capture an approved PayPal order, persist it and send the confirmation email. */
export async function POST(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!/^[A-Z0-9]{8,32}$/.test(orderId)) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }

  try {
    const { ok, status, data } = await paypalFetch(`/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: { "PayPal-Request-Id": `capture-${orderId}` },
    });

    if (!ok) {
      // e.g. INSTRUMENT_DECLINED → client should restart the flow
      const issue = data?.details?.[0]?.issue ?? "CAPTURE_FAILED";
      return NextResponse.json({ error: issue, details: data?.details }, { status: status >= 500 ? 502 : 422 });
    }

    try {
      await recordCapturedOrder(data);
    } catch (e) {
      // Payment succeeded — don't fail the customer. Webhook will retry persistence.
      console.error("Persist after capture failed", e);
    }

    const capture = data?.purchase_units?.[0]?.payments?.captures?.[0];
    return NextResponse.json({ id: data.id, status: capture?.status ?? data.status });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
