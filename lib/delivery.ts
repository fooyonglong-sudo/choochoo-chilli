export type DeliveryRule = {
  slug: string;
  method: "delivery" | "self-collection";
  title: string;
  description: string;
  fee: number;
  minOrder: number;
  active: boolean;
  sortOrder: number;
  notes: string;
};

export function deliveryLabel(method: string) {
  return method === "self-collection" ? "Self-collection" : "Delivery";
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: "SGD",
    minimumFractionDigits: 2,
  }).format(value);
}
