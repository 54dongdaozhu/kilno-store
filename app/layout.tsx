import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { PRODUCT } from "@/lib/product";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: `${PRODUCT.name} — Hand-thrown Stoneware Coffee Dripper | ${PRODUCT.brand}`,
  description:
    "A hand-thrown stoneware pour-over dripper that holds heat for a sweeter, more even extraction. Free US shipping and 30-day returns.",
  openGraph: { images: ["/images/hero.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <div className="announce">Free US shipping on every order · 30-day no-questions returns</div>
        <header className="header">
          <div className="container header-inner">
            <Link href="/" className="logo" id="logo-home">KILNO</Link>
            <nav className="nav" aria-label="Primary">
              <a href="/#details">Details</a>
              <a href="/#reviews">Reviews</a>
              <a href="/#faq">FAQ</a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="footer">
          <div className="container footer-inner">
            <span>© {new Date().getFullYear()} {PRODUCT.brand} Studio</span>
            <span>
              <Link href="/policies#shipping">Shipping</Link>
              <Link href="/policies#returns">Returns</Link>
              <Link href="/policies#privacy">Privacy</Link>
              <a href="mailto:hello@kilno.co">Contact</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
