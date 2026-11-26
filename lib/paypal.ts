// Minimal PayPal REST client using fetch only (runs on Cloudflare's edge runtime).
// Docs: https://developer.paypal.com/docs/api/orders/v2/

const BASE =
  process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;

  const id = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal credentials are not configured");

  const res = await fetch(`${BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal auth failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

export async function paypalFetch<T = any>(
  path: string,
  init: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<{ ok: boolean; status: number; data: T }> {
  const token = await getAccessToken();
  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  return { ok: res.ok, status: res.status, data };
}

/** Verify a webhook really came from PayPal. */
export async function verifyWebhookSignature(headers: Headers, event: unknown): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) throw new Error("PAYPAL_WEBHOOK_ID is not configured");

  const { ok, data } = await paypalFetch<{ verification_status: string }>(
    "/v1/notifications/verify-webhook-signature",
    {
      method: "POST",
      body: {
        auth_algo: headers.get("paypal-auth-algo"),
        cert_url: headers.get("paypal-cert-url"),
        transmission_id: headers.get("paypal-transmission-id"),
        transmission_sig: headers.get("paypal-transmission-sig"),
        transmission_time: headers.get("paypal-transmission-time"),
        webhook_id: webhookId,
        webhook_event: event,
      },
    },
  );
  return ok && data.verification_status === "SUCCESS";
}

/** Normalise a captured PayPal order into the shape we store. */
export function extractOrderDetails(order: any) {
  const pu = order?.purchase_units?.[0] ?? {};
  const capture = pu?.payments?.captures?.[0];
  const shipping = pu?.shipping;
  return {
    paypal_order_id: order.id as string,
    paypal_capture_id: (capture?.id as string) ?? null,
    captureStatus: (capture?.status as string) ?? order.status,
    email: (order?.payer?.email_address as string) ?? null,
    customer_name:
      shipping?.name?.full_name ??
      [order?.payer?.name?.given_name, order?.payer?.name?.surname].filter(Boolean).join(" ") ??
      null,
    shipping_address: shipping?.address ?? null,
    items: (pu?.items ?? []).map((i: any) => ({
      name: i.name,
      sku: i.sku,
      quantity: Number(i.quantity),
      unit_amount: Number(i.unit_amount?.value ?? 0),
    })),
    amount: Number(capture?.amount?.value ?? pu?.amount?.value ?? 0),
    currency: (capture?.amount?.currency_code ?? pu?.amount?.currency_code ?? "USD") as string,
  };
}
