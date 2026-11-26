import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping, Returns & Privacy — Kilno",
  description: "Kilno shipping times, 30-day return policy and privacy policy.",
};

// TODO: replace with your real business details before going live (PayPal reviews these pages).
export default function Policies() {
  return (
    <main className="container page">
      <h1>Store policies</h1>

      <h2 id="shipping">Shipping</h2>
      <p>All orders ship free within the United States. Orders leave our studio within 1–2 business days and typically arrive in 3–5 business days. You&apos;ll receive a tracking number by email once your order ships.</p>

      <h2 id="returns">Returns &amp; refunds</h2>
      <p>Not in love? Return any unused item within 30 days of delivery for a full refund to your original payment method. Email us to start a return. If an item arrives damaged, send us a photo within 14 days and we&apos;ll replace it free of charge.</p>

      <h2 id="privacy">Privacy</h2>
      <p>We collect only the information needed to fulfil your order (name, email, shipping address). Payments are processed by PayPal; we never see or store your card details. We do not sell your data. Order confirmation and shipping emails are sent via our email provider. To request deletion of your data, email hello@kilno.co.</p>

      <h2 id="contact">Contact</h2>
      <p>hello@kilno.co</p>
    </main>
  );
}
