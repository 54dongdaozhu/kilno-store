import * as React from "react";
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Section, Text, Row, Column,
} from "@react-email/components";
import { styles } from "./styles";

type Item = { name: string; sku: string; quantity: number; unit_amount: number };

export type OrderConfirmationProps = {
  customerName: string;
  orderNumber: string;
  items: Item[];
  total: string;
  currency: string;
  shippingAddress?: Record<string, string> | null;
};

const money = (n: number, c: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: c }).format(n);

export default function OrderConfirmation({
  customerName, orderNumber, items, total, currency, shippingAddress,
}: OrderConfirmationProps) {
  const a = shippingAddress;
  return (
    <Html>
      <Head />
      <Preview>Your Kilno order {orderNumber} is confirmed</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.brand}>KILNO</Text>
          <Heading style={styles.h1}>Thank you, {customerName.split(" ")[0] || "friend"}.</Heading>
          <Text style={styles.p}>
            Your order is confirmed and our studio is getting it ready. You&apos;ll get another email with
            tracking as soon as it ships (usually within 1–2 business days).
          </Text>

          <Section style={styles.card}>
            <Text style={styles.label}>Order {orderNumber}</Text>
            {items.map((i) => (
              <Row key={i.sku} style={{ marginBottom: 6 }}>
                <Column><Text style={styles.item}>{i.name} × {i.quantity}</Text></Column>
                <Column align="right"><Text style={styles.item}>{money(i.unit_amount * i.quantity, currency)}</Text></Column>
              </Row>
            ))}
            <Hr style={styles.hr} />
            <Row>
              <Column><Text style={styles.total}>Total</Text></Column>
              <Column align="right"><Text style={styles.total}>{total}</Text></Column>
            </Row>
          </Section>

          {a && (
            <Section>
              <Text style={styles.label}>Shipping to</Text>
              <Text style={styles.p}>
                {customerName}<br />
                {a.address_line_1}{a.address_line_2 ? `, ${a.address_line_2}` : ""}<br />
                {a.admin_area_2}, {a.admin_area_1} {a.postal_code}<br />
                {a.country_code}
              </Text>
            </Section>
          )}

          <Hr style={styles.hr} />
          <Text style={styles.muted}>Questions? Just reply to this email — a real person will answer.</Text>
        </Container>
      </Body>
    </Html>
  );
}
