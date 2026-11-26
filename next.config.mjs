import { setupDevPlatform } from "@cloudflare/next-on-pages/next-dev";

// Lets `next dev` access Cloudflare bindings locally (no-op in production).
if (process.env.NODE_ENV === "development") {
  await setupDevPlatform();
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cloudflare Pages has no Node image optimizer; serve images as-is (pre-sized JPGs).
  images: { unoptimized: true },
};

export default nextConfig;
