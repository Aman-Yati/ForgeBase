import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  deploymentId:
    process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA,
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
