export type CheckoutMode = "intent-only" | "hosted" | "bank-transfer" | "stripe";

type CheckoutPlan = {
  mode: CheckoutMode;
  label: string;
  summary: string;
  nextStep: string;
};

function normalizeMode(value: string | undefined): CheckoutMode {
  const mode = value?.trim().toLowerCase();
  if (mode === "hosted" || mode === "bank-transfer" || mode === "intent-only" || mode === "stripe") {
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
    case "stripe":
      return {
        mode,
        label: "Pay by card or PayNow",
        summary: "Orders are captured, then you're taken to a secure Stripe checkout to pay by card or PayNow.",
        nextStep: "Payment handled by Stripe. Check your email for confirmation.",
      };
    case "intent-only":
    default:
      return {
        mode: "intent-only",
        label: "Order first",
        summary: "Orders are saved first. We will confirm delivery and payment manually after submission.",
        nextStep: "We will contact you to confirm the order, delivery, and payment arrangement.",
      };
  }
}
