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
  serverExternalPackages: ["pg", "pg-native", "nodemailer"],
  // Amplify Gen 1 only injects env vars at build time, not into the Lambda runtime.
  // Explicitly baking server-side vars here makes them available at runtime.
  env: {
    DATABASE_URL: process.env.DATABASE_URL ?? "",
    CHILLI_ADMIN_PASSWORD: process.env.CHILLI_ADMIN_PASSWORD ?? "",
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ?? "",
    CHILLI_CHECKOUT_MODE: process.env.CHILLI_CHECKOUT_MODE ?? "",
    CHILLI_SITE_URL: process.env.CHILLI_SITE_URL ?? "",
    CHILLI_PAYNOW_NAME: process.env.CHILLI_PAYNOW_NAME ?? "",
    CHILLI_PAYNOW_PROXY_TYPE: process.env.CHILLI_PAYNOW_PROXY_TYPE ?? "",
    CHILLI_PAYNOW_REFERENCE_PREFIX: process.env.CHILLI_PAYNOW_REFERENCE_PREFIX ?? "",
    CHILLI_PAYNOW_QR_IMAGE_URL: process.env.CHILLI_PAYNOW_QR_IMAGE_URL ?? "",
    GMAIL_USER: process.env.GMAIL_USER ?? "",
    GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ?? "",
  },
};

export default nextConfig;
