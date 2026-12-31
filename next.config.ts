import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Leave room for multipart overhead below Vercel's default request limit.
  env: { PROJECT_UPLOAD_MB: process.env.VERCEL === "1" ? "4" : "8" },
};

export default nextConfig;
