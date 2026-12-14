import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "jasmine-citric-sermon.ngrok-free.dev",
    "localhost",
    "127.0.0.1",
  ],

  // Top-level in Next 16 (not under experimental)
  turbopackFileSystemCacheForBuild: false,

  experimental: {
    agentFeedback: true,
    workerThreads: false,
    cpus: 1,
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 50,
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