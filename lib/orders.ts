import { db, type OrderRow } from "@/lib/supabase";
import { extractOrderDetails } from "@/lib/paypal";
import { sendOrderConfirmation } from "@/lib/email";
import { formatMoney } from "@/lib/product";

/** Short human-friendly order number derived from the PayPal order id. */
export const orderNumber = (paypalOrderId: string) => `#KL-${paypalOrderId.slice(-8).toUpperCase()}`;

const STATUS_MAP: Record<string, string> = {
  COMPLETED: "paid",
  PENDING: "pending",
  DECLINED: "denied",
  FAILED: "denied",
  REFUNDED: "refunded",
};

/**
 * Idempotently persist a captured PayPal order and send the confirmation email exactly once.
 * Called from both the capture endpoint and the webhook — whichever arrives first wins.
 */
export async function recordCapturedOrder(paypalOrder: any) {
  const d = extractOrderDetails(paypalOrder);
  const status = STATUS_MAP[d.captureStatus] ?? "pending";

  const { data: row, error } = await db()
    .from("orders")
    .upsert(
      {
        paypal_order_id: d.paypal_order_id,
        paypal_capture_id: d.paypal_capture_id,
        status,
        email: d.email,
        customer_name: d.customer_name,
        shipping_address: d.shipping_address,
        items: d.items,
        amount: d.amount,
        currency: d.currency,
        paid_at: status === "paid" ? new Date().toISOString() : null,
      },
      { onConflict: "paypal_order_id" },
    )
    .select()
    .single<OrderRow>();
  if (error) throw new Error(`DB upsert failed: ${error.message}`);

  if (status === "paid") await sendConfirmationOnce(row);
  return row;
}

async function sendConfirmationOnce(row: OrderRow) {
  if (!row.email || row.confirmation_sent_at) return;

  // Atomic claim: only one concurrent caller gets the row back.
  const { data: claimed } = await db()
    .from("orders")
    .update({ confirmation_sent_at: new Date().toISOString() })
    .eq("id", row.id)
    .is("confirmation_sent_at", null)
    .select("id");
  if (!claimed?.length) return;

  try {
    await sendOrderConfirmation(row.email, {
      customerName: row.customer_name ?? "",
      orderNumber: orderNumber(row.paypal_order_id),
      items: row.items,
      total: formatMoney(Number(row.amount), row.currency),
      currency: row.currency,
      shippingAddress: row.shipping_address,
    });
  } catch (e) {
    // Release the claim so the webhook retry can resend.
    await db().from("orders").update({ confirmation_sent_at: null }).eq("id", row.id);
    console.error("Confirmation email failed", e);
  }
}
