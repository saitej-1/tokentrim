import type { NextConfig } from "next";

// Scripts need 'unsafe-inline' because Next.js inlines its bootstrap script. Everything else is
// locked to this site: no framing, no other form targets, no plugins, no third-party calls.
// 'unsafe-eval' is added only in development, where React needs it.
const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // The scaffold enabled `cacheComponents`. This app has no data worth caching (share pages are
  // computed from the URL), so it is off to keep rendering simple. See README "Decisions".
  poweredByHeader: false,
  async headers() {
    return [
      {
        // A report page and its preview image depend only on the link, so a shared CDN can keep them.
        // That removes repeat server work and the per-request image rendering cost.
        source: "/r/:token*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
