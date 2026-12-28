import type { NextConfig } from "next";
import { dataset, projectId } from "./sanity/env";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: `/images/${projectId}/${dataset}/**` }],
  },
  async redirects() {
    return [{
      source: "/knowledge-base/welcome-to-pwr",
      destination: "/about",
      permanent: true,
    }, {
      source: "/explore/leagues",
      destination: "/events",
      permanent: true,
    }, {
      source: "/explore/club-races",
      destination: "/events",
      permanent: true,
    }, {
      source: "/knowledge-base/member-events",
      destination: "/events",
      permanent: true,
    }, {
      source: "/knowledge-base/events-and-petts-wood-10k",
      destination: "/events",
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
