import Gallery from "@/components/Gallery";
import BuyBox from "@/components/BuyBox";
import StickyBar from "@/components/StickyBar";
import { PRODUCT } from "@/lib/product";

const FEATURES = [
  { t: "Holds heat, brews sweeter", d: "Thick stoneware walls keep the slurry at a steady temperature, so extraction is even and the cup tastes rounder — no bitter edges." },
  { t: "Spiral ribs, steady flow", d: "Interior ribs let air escape around the filter for a consistent 2:30–3:00 drawdown, whether you brew one cup or two." },
  { t: "Thrown by hand, glazed to last", d: "Each piece is wheel-thrown and fired at 1,240°C. Lead-free, dishwasher-safe, and every speckle is unique." },
];

const REVIEWS = [
  { q: "My morning ritual feels like a small ceremony now. And the coffee is genuinely better than my plastic V60.", n: "Hannah R.", l: "Portland, OR" },
  { q: "Heavier and nicer in person than the photos. Packed beautifully — arrived in two days.", n: "Marcus T.", l: "Austin, TX" },
  { q: "Bought one for myself, then two more as gifts. Everyone asks where it's from.", n: "Priya S.", l: "Brooklyn, NY" },
];

const FAQ = [
  { q: "What filters does it use?", a: "Standard #2 cone filters (V60-02 or Melitta #2 both fit). Each order includes a starter pack of 40." },
  { q: "How long does shipping take?", a: "Orders ship from our studio within 1–2 business days. US delivery usually takes 3–5 business days, and you'll get tracking by email." },
  { q: "What if it arrives damaged?", a: "Email us a photo within 14 days and we'll send a replacement immediately — no need to return the broken piece." },
  { q: "Can I return it?", a: "Yes. If you're not in love with it, return it within 30 days for a full refund." },
  { q: "How do I pay?", a: "Checkout is handled securely by PayPal. You can pay with your PayPal balance, Pay Later, Venmo, or any debit/credit card — no PayPal account required." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: PRODUCT.name,
  brand: { "@type": "Brand", name: PRODUCT.brand },
  image: PRODUCT.images.map((i) => i.src),
  description: PRODUCT.tagline,
  aggregateRating: { "@type": "AggregateRating", ratingValue: PRODUCT.rating, reviewCount: PRODUCT.reviewCount },
  offers: PRODUCT.variants.map((v) => ({
    "@type": "Offer", sku: v.sku, price: v.price, priceCurrency: PRODUCT.currency, availability: "https://schema.org/InStock",
  })),
};

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="container product" aria-labelledby="product-title">
        <Gallery images={PRODUCT.images} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="rating">
            <span className="stars" aria-hidden>★★★★★</span>
            <span>{PRODUCT.rating} · {PRODUCT.reviewCount.toLocaleString()} reviews</span>
          </div>
          <h1 id="product-title">{PRODUCT.name}</h1>
          <p className="tagline">{PRODUCT.tagline}</p>
          <BuyBox />
        </div>
      </section>

      <section className="section section-alt" id="details">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Why it&apos;s different</p>
            <h2>Made for the ten quiet minutes that start your day.</h2>
          </div>
          <div className="features">
            {FEATURES.map((f, i) => (
              <article className="feature" key={f.t}>
                <div className="num">0{i + 1}</div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container story">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/lifestyle.jpg" alt="Brewing coffee with the Kilno dripper" width={1200} height={896} loading="lazy" />
          <div>
            <p className="eyebrow">The details</p>
            <h2>Small batch. Built to be used every day.</h2>
            <p>We make Kilno in small runs so every piece gets a careful look before it leaves the studio. It&apos;s simple on purpose: one material, one shape, nothing to break or replace.</p>
            <ul className="specs">
              <li><span>Material</span><span>Glazed stoneware</span></li>
              <li><span>Capacity</span><span>1–4 cups</span></li>
              <li><span>Filter</span><span>#2 cone (40 included)</span></li>
              <li><span>Carafe (Brew Set)</span><span>400 ml borosilicate glass</span></li>
              <li><span>Care</span><span>Dishwasher safe</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="reviews">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Reviews</p>
            <h2>Loved by {PRODUCT.reviewCount.toLocaleString()} morning people.</h2>
          </div>
          <div className="reviews">
            {REVIEWS.map((r) => (
              <figure className="review" key={r.n} style={{ margin: 0 }}>
                <span className="stars" aria-label="5 out of 5 stars">★★★★★</span>
                <blockquote>&ldquo;{r.q}&rdquo;</blockquote>
                <cite>{r.n} · {r.l}</cite>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container faq">
          <div className="section-head">
            <p className="eyebrow">FAQ</p>
            <h2>Good questions.</h2>
          </div>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section section-alt cta-band">
        <div className="container">
          <h2>Better coffee starts tomorrow morning.</h2>
          <p className="muted" style={{ margin: "14px 0 28px" }}>{PRODUCT.freeShippingNote}</p>
          <a href="#buy" className="btn" id="cta-bottom">Get your Kilno</a>
        </div>
      </section>

      <StickyBar />
    </main>
  );
}
