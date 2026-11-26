import type { Metadata } from "next";
import Link from "next/link";
import { db, type OrderRow } from "@/lib/supabase";
import { orderNumber } from "@/lib/orders";
import { formatMoney } from "@/lib/product";

export const runtime = "edge";
export const metadata: Metadata = { title: "Thank you — Kilno", robots: { index: false } };

async function getOrder(id?: string): Promise<OrderRow | null> {
  if (!id || !/^[A-Z0-9]{8,32}$/.test(id)) return null;
  try {
    const { data } = await db().from("orders").select("*").eq("paypal_order_id", id).maybeSingle<OrderRow>();
    return data;
  } catch {
    return null;
  }
}

export default async function ThankYou({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: id } = await searchParams;
  const order = await getOrder(id);

  return (
    <main className="container page">
      <div className="check" aria-hidden>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
      <h1>Thank you{order?.customer_name ? `, ${order.customer_name.split(" ")[0]}` : ""}.</h1>
      <p style={{ fontSize: "1.1rem" }}>
        Your order is confirmed. A receipt is on its way to {order?.email ?? "your inbox"}, and we&apos;ll email tracking as soon as it ships.
      </p>

      {id && (
        <div className="thanks-card">
          <p className="eyebrow">Order {orderNumber(id)}</p>
          {order ? (
            <>
              {order.items.map((i) => (
                <div key={i.sku} style={{ display: "flex", justifyContent: "space-between", margin: "6px 0" }}>
                  <span>{i.name} × {i.quantity}</span>
                  <span>{formatMoney(i.unit_amount * i.quantity, order.currency)}</span>
                </div>
              ))}
              <hr style={{ border: 0, borderTop: "1px solid var(--sand-200)", margin: "16px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
                <span>Total paid</span>
                <span>{formatMoney(Number(order.amount), order.currency)}</span>
              </div>
            </>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Payment received — your order details will appear in your confirmation email shortly.</p>
          )}
        </div>
      )}

      <p style={{ marginTop: 40 }}><Link href="/" className="btn" id="back-home">Back to shop</Link></p>
    </main>
  );
}
