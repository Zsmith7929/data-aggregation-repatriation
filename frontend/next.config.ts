import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // Pin Turbopack root to this directory so it ignores the orchestration
  // package-lock.json one level up. Next 16 otherwise infers the wrong root.
  turbopack: { root: import.meta.dirname },
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  },
};

export default nextConfig;
