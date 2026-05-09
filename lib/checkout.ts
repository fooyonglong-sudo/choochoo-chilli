export type CheckoutMode = "intent-only" | "hosted" | "bank-transfer";

type CheckoutPlan = {
  mode: CheckoutMode;
  label: string;
  summary: string;
  nextStep: string;
};

function normalizeMode(value: string | undefined): CheckoutMode {
  const mode = value?.trim().toLowerCase();
  if (mode === "hosted" || mode === "bank-transfer" || mode === "intent-only") {
    return mode;
  }

  return "intent-only";
}

export function getCheckoutMode(): CheckoutMode {
  return normalizeMode(process.env.CHILLI_CHECKOUT_MODE ?? "hosted");
}

export function getCheckoutPlan(mode: CheckoutMode = getCheckoutMode()): CheckoutPlan {
  switch (mode) {
    case "hosted":
      return {
        mode,
        label: "PayNow / PayLah",
        summary: "Orders are captured first, then handed off to a PayNow payment review screen with merchant details.",
        nextStep: "Show the customer the PayNow/SGQR instructions and reconcile payment manually from admin.",
      };
    case "bank-transfer":
      return {
        mode,
        label: "Bank transfer",
        summary: "Orders are captured first and confirmed manually with payment instructions.",
        nextStep: "Show bank transfer instructions in the thank-you flow and admin review.",
      };
    case "intent-only":
    default:
      return {
        mode: "intent-only",
        label: "Intent-only",
        summary: "Orders are saved as purchase intent while the payment decision remains open.",
        nextStep: "Choose the final payment path before wiring the next release.",
      };
  }
}
