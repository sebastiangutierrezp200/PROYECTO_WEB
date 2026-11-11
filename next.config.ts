import type { NextConfig } from "next";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
const storageOrigin = supabase ? new URL(supabase) : null;
const localStorage = storageOrigin?.origin === "http://127.0.0.1:56321";
const config: NextConfig = {
  devIndicators: false,
  experimental: {
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
  images: {
    dangerouslyAllowLocalIP: localStorage,
    maximumRedirects: 0,
    localPatterns: [
      {
        pathname: "/**",
      },
    ],
    remotePatterns: [
      ...(supabase
        ? [
            {
              protocol: (localStorage ? "http" : "https") as "http" | "https",
              hostname: new URL(supabase).hostname,
              port: new URL(supabase).port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "**.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "i.vimeocdn.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default config;
