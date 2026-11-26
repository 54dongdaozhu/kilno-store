// Single source of truth for catalogue + pricing.
// Prices are ALWAYS recomputed on the server from this file — never trusted from the browser.

export type Variant = {
  id: string;
  name: string;
  description: string;
  price: number; // USD
  compareAt?: number;
  sku: string;
};

export const PRODUCT = {
  brand: "Kilno",
  name: "The Kilno Pour-Over",
  tagline: "Hand-thrown stoneware. Slower mornings, better coffee.",
  rating: 4.9,
  reviewCount: 1284,
  currency: "USD",
  maxQty: 5,
  freeShippingNote: "Free US shipping · 30-day returns",
  images: [
    { src: "/images/hero.jpg", alt: "Speckled stoneware pour-over dripper on a glass carafe" },
    { src: "/images/lifestyle.jpg", alt: "Pouring hot water into the Kilno dripper in a sunlit kitchen" },
  ],
  variants: [
    {
      id: "dripper",
      name: "Dripper",
      description: "Stoneware dripper only",
      price: 38,
      compareAt: 48,
      sku: "KLN-DRP-01",
    },
    {
      id: "set",
      name: "Brew Set",
      description: "Dripper + 400ml glass carafe",
      price: 64,
      compareAt: 86,
      sku: "KLN-SET-01",
    },
  ] satisfies Variant[],
} as const;

export const SHIPPING_FEE = 0;

export function getVariant(id: string): Variant | undefined {
  return PRODUCT.variants.find((v) => v.id === id);
}

export function formatMoney(n: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);
}
