"use client";

import { useEffect, useState } from "react";
import { PRODUCT, formatMoney } from "@/lib/product";

/** Mobile-only bar that appears once the main buy box scrolls out of view. */
export default function StickyBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById("buy");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const from = Math.min(...PRODUCT.variants.map((v) => v.price));
  return (
    <div className={`sticky-bar${show ? " show" : ""}`} aria-hidden={!show}>
      <div>
        <strong style={{ display: "block", fontSize: ".95rem" }}>{PRODUCT.name}</strong>
        <span className="muted" style={{ fontSize: ".85rem" }}>From {formatMoney(from)}</span>
      </div>
      <a href="#buy" className="btn" id="sticky-buy" tabIndex={show ? 0 : -1}>Buy now</a>
    </div>
  );
}
