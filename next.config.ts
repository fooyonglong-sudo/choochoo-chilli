import type { NextConfig } from "next";

// Log at build time so Amplify build logs confirm whether DATABASE_URL is injected
if (process.env.DATABASE_URL) {
  console.log("[next.config] DATABASE_URL is SET (host redacted)");
} else {
  console.log("[next.config] DATABASE_URL is NOT SET — check Amplify env vars");
}

const nextConfig: NextConfig = {
  // Required for Amplify Gen 1 SSR: ensures env vars are injected into the Lambda runtime
  output: "standalone",
  // pg uses native Node.js APIs — must not be bundled by webpack
  serverExternalPackages: ["pg", "pg-native"],
};

export default nextConfig;
