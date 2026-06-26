import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["pg", "bcryptjs", "@react-pdf/renderer", "puppeteer-core"],
};

export default nextConfig;
