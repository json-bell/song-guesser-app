import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // For trying the dev server from a phone on the same wifi. No effect on a build.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
