import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "jasmine-citric-sermon.ngrok-free.dev",
    "localhost",
    "127.0.0.1",
  ],

  experimental: {
    agentFeedback: true,

    // Disable Turbopack's build-time filesystem cache.
    // This is the single biggest memory win for large builds —
    // the cache lives in Rust (off the V8 heap), so NODE_OPTIONS
    // cannot constrain it.
    turbopackFileSystemCacheForBuild: false,

    // Disable source maps during `next build`.
    // Measured at ~400 MB–3.7 GB savings on large projects,
    // with no effect on runtime behaviour.
    turbopackSourceMaps: false,
  },

  cacheComponents: true,
  partialPrefetching: true,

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