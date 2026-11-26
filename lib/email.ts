import { Resend } from "resend";
import { render } from "@react-email/render";
import OrderConfirmation, { type OrderConfirmationProps } from "@/emails/OrderConfirmation";
import ShippingNotification, { type ShippingNotificationProps } from "@/emails/ShippingNotification";

function client() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not configured");
  return new Resend(key);
}

const FROM = () => process.env.EMAIL_FROM || "Kilno <onboarding@resend.dev>";

export async function sendOrderConfirmation(to: string, props: OrderConfirmationProps) {
  const html = await render(OrderConfirmation(props));
  const { error } = await client().emails.send({
    from: FROM(),
    to,
    bcc: process.env.ADMIN_EMAIL ? [process.env.ADMIN_EMAIL] : undefined,
    subject: `Order ${props.orderNumber} confirmed`,
    html,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}

export async function sendShippingNotification(to: string, props: ShippingNotificationProps) {
  const html = await render(ShippingNotification(props));
  const { error } = await client().emails.send({
    from: FROM(),
    to,
    subject: `Order ${props.orderNumber} has shipped`,
    html,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}
