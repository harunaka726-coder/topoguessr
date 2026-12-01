import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components / partial prefetch are not stable on Cloudflare Workers yet
  // (cause Error 1101). Keep disabled until OpenNext support lands.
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

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
