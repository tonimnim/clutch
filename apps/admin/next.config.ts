import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@clutch/auth", "@clutch/db", "@clutch/ui"],
};

export default nextConfig;
