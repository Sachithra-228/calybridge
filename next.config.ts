import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  redirects: async () => [{ source: "/contact", destination: "/about#talk", permanent: false }],
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
