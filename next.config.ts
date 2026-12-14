import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "jasmine-citric-sermon.ngrok-free.dev",
    "localhost",
    "127.0.0.1",
  ],

  experimental: {
    agentFeedback: true,

    // Force static generation to run in a child process where
    // NODE_OPTIONS is respected instead of a worker thread.
    workerThreads: false,

    // Use only 1 static-generation worker.
    cpus: 1,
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