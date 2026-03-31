import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@clutch/auth", "@clutch/cache", "@clutch/cloudinary", "@clutch/db", "@clutch/email", "@clutch/ui", "@clutch/pusher"],
};

export default nextConfig;
