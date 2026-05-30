import { getProducts } from "@/lib/chilli-data";
import { getCheckoutPlan } from "@/lib/checkout";
import { getDeliveryRules, getSiteSettings } from "@/lib/chilli-data";

export const dynamic = "force-dynamic";
import { CartCheckoutFlow } from "@/components/cart-checkout-flow";

export default async function CartPage({
  searchParams,
}: {
  searchParams?: Promise<{ add?: string | string[] }>;
}) {
  const [products, deliveryRules, siteSettings] = await Promise.all([getProducts(), getDeliveryRules(), getSiteSettings()]);
  const checkoutPlan = getCheckoutPlan();
  const params = (await searchParams) ?? {};
  const addParam = Array.isArray(params.add) ? params.add[0] : params.add;
  const initialItems =
    addParam && products.find((product) => product.slug === addParam)
      ? [{ slug: addParam, quantity: 1 }]
      : products[0]
        ? [{ slug: products[0].slug, quantity: 1 }]
        : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Cart</p>
      <h1 className="mt-2 font-display text-5xl tracking-tight">Your basket</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-surface-muted">
        This starts as a review-first basket, with live item selection and a final submit step that lands in Postgres.
      </p>
      <div className="mt-6 rounded-[1.5rem] bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Checkout path</p>
        <div className="mt-2 text-2xl font-black tracking-tight text-primary">{checkoutPlan.label}</div>
        <p className="mt-2 text-sm leading-6 text-surface-muted">{checkoutPlan.summary}</p>
      </div>
      <CartCheckoutFlow products={products} deliveryRules={deliveryRules} initialItems={initialItems} siteSettings={siteSettings} />
    </div>
  );
}
