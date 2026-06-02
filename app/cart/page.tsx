import { getProducts } from "@/lib/chilli-data";
import { getDeliveryRules, getSiteSettings } from "@/lib/chilli-data";

export const dynamic = "force-dynamic";
import { CartCheckoutFlow } from "@/components/cart-checkout-flow";

export default async function CartPage({
  searchParams,
}: {
  searchParams?: Promise<{ add?: string | string[] }>;
}) {
  const [products, deliveryRules, siteSettings] = await Promise.all([getProducts(), getDeliveryRules(), getSiteSettings()]);
  const params = (await searchParams) ?? {};
  const addParam = Array.isArray(params.add) ? params.add[0] : params.add;
  const initialItems =
    addParam && products.find((product) => product.slug === addParam)
      ? [{ slug: addParam, quantity: 1 }]
      : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Cart</p>
      <h1 className="mt-2 font-display text-5xl tracking-tight">Your basket</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-surface-muted">
        Order first. No payment is needed now. We will confirm details with you after the request is sent.
      </p>
      <CartCheckoutFlow
        products={products}
        deliveryRules={deliveryRules}
        initialItems={initialItems}
        siteSettings={siteSettings}
        shouldCleanAddParam={Boolean(addParam)}
      />
    </div>
  );
}
