import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones/other PCs on the same Wi-Fi open the dev server via its network URL
  // (e.g. http://192.168.x.x:3000). Only private LAN ranges are allowed; dev mode only.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
