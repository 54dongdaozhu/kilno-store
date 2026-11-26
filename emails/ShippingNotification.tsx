import * as React from "react";
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import { styles } from "./styles";

export type ShippingNotificationProps = {
  customerName: string;
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string | null;
};

export default function ShippingNotification({
  customerName, orderNumber, carrier, trackingNumber, trackingUrl,
}: ShippingNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>Your Kilno order {orderNumber} is on its way</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.brand}>KILNO</Text>
          <Heading style={styles.h1}>It&apos;s on the way.</Heading>
          <Text style={styles.p}>
            Hi {customerName.split(" ")[0] || "there"}, your order {orderNumber} has left our studio,
            carefully wrapped and ready for its journey.
          </Text>
          <Section style={styles.card}>
            <Text style={styles.label}>Carrier</Text>
            <Text style={styles.item}>{carrier}</Text>
            <Text style={styles.label}>Tracking number</Text>
            <Text style={styles.item}>{trackingNumber}</Text>
          </Section>
          {trackingUrl && (
            <Section style={{ textAlign: "center", margin: "24px 0" }}>
              <Button href={trackingUrl} style={styles.button}>Track your package</Button>
            </Section>
          )}
          <Hr style={styles.hr} />
          <Text style={styles.muted}>Questions? Just reply to this email.</Text>
        </Container>
      </Body>
    </Html>
  );
}
