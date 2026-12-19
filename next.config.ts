import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  ...(isDev
    ? {
        async rewrites() {
          return [
            {
              source: "/:subject(physics|chemistry|biology|english)/:slug([a-z0-9-]+)",
              destination: "/:subject/:slug.html",
            },
          ];
        },
      }
    : {
        output: "export",
      }),
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
