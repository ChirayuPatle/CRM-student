import type { NextConfig } from "next";

const adminApiUrl = (process.env.ADMIN_API_URL || "http://localhost:3000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${adminApiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
