import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  async headers() {
    const staticAssetCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=86400",
      },
    ];
    return [
      {
        source: "/images/:path*",
        headers: staticAssetCache,
      },
      {
        source: "/favicon.ico",
        headers: staticAssetCache,
      },
      {
        source: "/favicon-:size.png",
        headers: staticAssetCache,
      },
      {
        source: "/apple-touch-icon.png",
        headers: staticAssetCache,
      },
      {
        source: "/android-chrome-:size.png",
        headers: staticAssetCache,
      },
    ];
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
