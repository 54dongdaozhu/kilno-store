import type { CSSProperties } from "react";

const ink = "#2b2620";
const sand = "#f6f1ea";

export const styles: Record<string, CSSProperties> = {
  body: { backgroundColor: sand, fontFamily: "Helvetica, Arial, sans-serif", margin: 0, padding: "32px 0" },
  container: { backgroundColor: "#fffdf9", maxWidth: 520, margin: "0 auto", padding: "40px 36px", borderRadius: 12 },
  brand: { fontSize: 13, letterSpacing: "0.32em", color: "#8a7c6a", margin: "0 0 24px" },
  h1: { fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 28, letterSpacing: "-0.01em", color: ink, margin: "0 0 12px" },
  p: { fontSize: 15, lineHeight: "24px", color: "#4d453b" },
  card: { backgroundColor: sand, borderRadius: 10, padding: "16px 20px", margin: "24px 0" },
  label: { fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8a7c6a", margin: "8px 0 4px" },
  item: { fontSize: 15, color: ink, margin: "2px 0" },
  total: { fontSize: 16, fontWeight: 700, color: ink, margin: 0 },
  hr: { borderColor: "#e6ddd0", margin: "16px 0" },
  muted: { fontSize: 13, color: "#8a7c6a" },
  button: { backgroundColor: ink, color: "#fff", padding: "12px 24px", borderRadius: 999, fontSize: 14, textDecoration: "none" },
};
