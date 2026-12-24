import type { NextConfig } from "next";
import { dataset, projectId } from "./sanity/env";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: `/images/${projectId}/${dataset}/**` }],
  },
  async redirects() {
    return [{
      source: "/knowledge-base/events-and-petts-wood-10k",
      destination: "/knowledge-base/member-events",
      permanent: true,
    }];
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
