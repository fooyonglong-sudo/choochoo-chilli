export type PayNowConfig = {
  merchantName: string;
  merchantProxy: string;
  proxyType: string;
  referencePrefix: string;
  qrImageUrl: string;
};

export function getPayNowConfig(): PayNowConfig {
  return {
    merchantName: process.env.CHILLI_PAYNOW_NAME?.trim() || "Choo Choo Chilli",
    merchantProxy: process.env.CHILLI_PAYNOW_PROXY?.trim() || "",
    proxyType: process.env.CHILLI_PAYNOW_PROXY_TYPE?.trim() || "uen",
    referencePrefix: process.env.CHILLI_PAYNOW_REFERENCE_PREFIX?.trim() || "CC",
    qrImageUrl: process.env.CHILLI_PAYNOW_QR_IMAGE_URL?.trim() || "/paynow/paylah-qr.jpg",
  };
}

export function buildPayNowReference(orderId: string) {
  const prefix = getPayNowConfig().referencePrefix || "CC";
  const suffix = orderId.replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase();
  return `${prefix}-${suffix || "ORDER"}`;
}
