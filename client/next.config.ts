import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.SCOPE_STANDALONE === "true" ? "standalone" : undefined,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
