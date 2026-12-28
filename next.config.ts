import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const PROJECT_ROOT = path.dirname(fileURLToPath(import.meta.url));

function isPreviewBuild(): boolean {
  const envMode = process.env.TTD_CONTENT_MODE?.trim().toLowerCase();
  if (envMode === "preview") return true;
  if (envMode === "public") return false;

  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  if (vercelEnv === "preview" || vercelEnv === "development") return true;
  if (vercelEnv === "production") return false;

  return process.env.NODE_ENV !== "production";
}

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: PROJECT_ROOT,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const rules = [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
    if (isPreviewBuild()) {
      rules.push({
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      });
    }
    return rules;
  },
};

export default nextConfig;
