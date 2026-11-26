import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Server-only Supabase client using the service-role key (bypasses RLS). */
export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export type OrderRow = {
  id: string;
  paypal_order_id: string;
  paypal_capture_id: string | null;
  status: string;
  email: string | null;
  customer_name: string | null;
  shipping_address: Record<string, string> | null;
  items: { name: string; sku: string; quantity: number; unit_amount: number }[];
  amount: number;
  currency: string;
  tracking_carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  confirmation_sent_at: string | null;
  created_at: string;
};
