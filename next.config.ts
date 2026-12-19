import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The scaffold enabled `cacheComponents`. This app has no data worth caching (share pages are
  // computed from the URL), so it is off to keep rendering simple. See README "Decisions".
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
