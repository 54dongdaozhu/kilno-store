"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PayPalScriptProvider, PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { PRODUCT, formatMoney } from "@/lib/product";

const CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "test";

function Buttons({ variantId, quantity }: { variantId: string; quantity: number }) {
  const [{ isPending }] = usePayPalScriptReducer();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const router = useRouter();
  // Refs keep the latest selection without re-mounting the PayPal iframe on every click.
  const sel = useRef({ variantId, quantity });
  sel.current = { variantId, quantity };

  return (
    <div className="pp-wrap">
      {isPending && (<><div className="pp-skeleton" /><div className="pp-skeleton" /></>)}
      {processing && <div className="processing">Confirming your order…</div>}
      <PayPalButtons
        style={{ layout: "vertical", shape: "pill", color: "black", label: "pay", height: 48 }}
        createOrder={async () => {
          setError(null);
          const res = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sel.current),
          });
          const data = (await res.json()) as { id?: string; error?: string };
          if (!res.ok || !data.id) {
            setError(data.error || "Could not start checkout. Please try again.");
            throw new Error(data.error);
          }
          return data.id;
        }}
        onApprove={async (data, actions) => {
          setProcessing(true);
          const res = await fetch(`/api/orders/${data.orderID}/capture`, { method: "POST" });
          const out = (await res.json()) as { error?: string; status?: string };
          if (out.error === "INSTRUMENT_DECLINED") {
            setProcessing(false);
            return actions.restart();
          }
          if (!res.ok) {
            setProcessing(false);
            setError("Payment could not be completed. You have not been charged.");
            return;
          }
          router.push(`/thank-you?order=${data.orderID}`);
        }}
        onCancel={() => setError(null)}
        onError={(err) => {
          console.error(err);
          setProcessing(false);
          setError((e) => e ?? "Something went wrong with PayPal. Please try again.");
        }}
      />
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export default function BuyBox() {
  const [variantId, setVariantId] = useState<string>(PRODUCT.variants[1].id);
  const [quantity, setQuantity] = useState(1);
  const variant = PRODUCT.variants.find((v) => v.id === variantId)!;
  const total = variant.price * quantity;
  const savePct = variant.compareAt ? Math.round((1 - variant.price / variant.compareAt) * 100) : 0;

  return (
    <div className="buy" id="buy">
      <div className="price-row">
        <span className="price">{formatMoney(variant.price)}</span>
        {variant.compareAt && <span className="compare">{formatMoney(variant.compareAt)}</span>}
        {savePct > 0 && <span className="save">Save {savePct}%</span>}
      </div>

      <div>
        <p className="eyebrow">Choose your set</p>
        <div className="variants">
          {PRODUCT.variants.map((v) => (
            <button
              key={v.id}
              id={`variant-${v.id}`}
              className="variant"
              aria-pressed={v.id === variantId}
              onClick={() => setVariantId(v.id)}
            >
              <strong>{v.name}</strong>
              <span>{v.description}</span>
              <em>{formatMoney(v.price)}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="qty-row">
        <span className="eyebrow" style={{ margin: 0 }}>Quantity</span>
        <div className="qty">
          <button id="qty-dec" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>−</button>
          <output aria-live="polite">{quantity}</output>
          <button id="qty-inc" aria-label="Increase quantity" disabled={quantity >= PRODUCT.maxQty} onClick={() => setQuantity((q) => q + 1)}>+</button>
        </div>
      </div>

      <div className="checkout">
        <div className="checkout-total">
          <span>Total · free shipping</span>
          <span>{formatMoney(total)}</span>
        </div>
        <PayPalScriptProvider
          options={{
            clientId: CLIENT_ID,
            currency: PRODUCT.currency,
            intent: "capture",
            components: "buttons",
            enableFunding: "venmo,paylater,card",
          }}
        >
          <Buttons variantId={variantId} quantity={quantity} />
        </PayPalScriptProvider>
      </div>

      <div className="assurances">
        <div>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg>
          Ships in 1–2 days
        </div>
        <div>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" /></svg>
          30-day returns
        </div>
        <div>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          Secure PayPal checkout
        </div>
      </div>
    </div>
  );
}
