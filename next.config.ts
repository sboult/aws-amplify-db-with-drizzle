import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";

function gitCommit() {
  if (existsSync(".build-commit")) return readFileSync(".build-commit", "utf8").trim();
  if (!existsSync(".git")) return "";
  const result = spawnSync("git", ["rev-parse", "--verify", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  return result.status === 0 ? result.stdout.trim() : "";
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_GIT_COMMIT: gitCommit() },
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "query", key: "ssr", value: "1" }],
        destination: "/ssr",
        permanent: false,
      },
    ];
  },
  headers() {
    return [
      {
        source: "/ssr",
        headers: [{ key: "Content-Security-Policy", value: "script-src 'none'" }],
      },
    ];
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
