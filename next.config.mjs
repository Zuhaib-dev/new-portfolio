import { withSentryConfig } from "@sentry/nextjs/config";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/mcp": ["./public/llms.txt", "./public/agents.md", "./public/openapi.json"],
    "/api/mcp/message": ["./public/llms.txt", "./public/agents.md", "./public/openapi.json"],
    "/api/send-email": ["./public/mail/*.png", "./public/mail/*.jpg"],
  },
  images: {
    // Serve AVIF first, then WebP — 40-70% smaller than PNG
    formats: ["image/avif", "image/webp"],
    // Cache optimized images for 30 days on the CDN
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "rydexx.netlify.app",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [{ source: "/opengraph-image", destination: "/zuhaib-rashid-social.jpg", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/portfolio-sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
      {
        source: "/site.webmanifest",
        headers: [
          { key: "Content-Type", value: "application/manifest+json" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
      {
        // Long-lived cache for all static public assets (images, fonts, pdf, icons)
        source: "/:file+.:ext(png|jpg|jpeg|gif|webp|avif|svg|ico|pdf|woff2|woff|ttf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: `
              default-src 'self';
              script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://vercel.live https://va.vercel-scripts.com https://www.clarity.ms https://scripts.clarity.ms https://c.bing.com https://www.googletagmanager.com https://tagassistant.google.com;
              style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://tagassistant.google.com;
              img-src 'self' https://i.scdn.co https://image-cdn-ak.spotifycdn.com https://image-cdn-fa.spotifycdn.com blob: data: https://*.clarity.ms https://c.bing.com https://github-readme-stats.vercel.app https://github-readme-streak-stats.herokuapp.com https://github-readme-activity-graph.vercel.app https://github-profile-trophy.vercel.app https://rydexx.netlify.app https://www.googletagmanager.com https://www.google-analytics.com;
              font-src 'self' https://fonts.gstatic.com;
              connect-src 'self' https://sentry.io https://*.sentry.io https://*.ingest.us.sentry.io https://*.clarity.ms https://c.bing.com https://github-readme-activity-graph.vercel.app https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://github-contributions-api.jogruber.de;
              worker-src 'self' blob:;
              object-src 'none';
              frame-src 'self' https://drive.google.com https://www.googletagmanager.com https://tagassistant.google.com;
              base-uri 'self';
              frame-ancestors 'self';
            `.replace(/\s{2,}/g, ' ').trim()
          },
          // ── Security headers ────────────────────────────────────────────────
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'X-Frame-Options',          value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options

  // Suppresses source map uploading logs during build
  silent: true,
  org: "sentry",
  project: "javascript-nextjs",
  // Hides source maps from generated client bundles
  hideSourceMaps: true,
});
