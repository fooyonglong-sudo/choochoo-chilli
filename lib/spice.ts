import type { Product } from "@/lib/catalog";

export function spiceLabel(heat: Product["heat"]) {
  if (heat === "Mild") return "Mild Spice";
  if (heat === "Medium") return "Medium Spice";
  return "Very Spicy";
}

export function spiceBadgeClass(heat: Product["heat"]) {
  if (heat === "Mild") return "bg-[#d87513] text-white";
  if (heat === "Medium") return "bg-[#b91c1c] text-white";
  return "bg-[#7f0d0d] text-white";
}
