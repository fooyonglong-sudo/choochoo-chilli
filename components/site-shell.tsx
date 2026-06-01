import Link from "next/link";
import { MessageCircle, ShoppingBag, Menu, Search } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";

const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Home Made Chilli" },
  { href: "/menu", label: "Bento Sets Delivery" },
  { href: "/catering", label: "Catering" },
  { href: "/cart", label: "Cart" },
];

export function SiteShell({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-surface text-surface-ink">
      <header className="sticky top-0 z-40 border-b border-[rgba(144,111,107,0.12)] bg-[rgba(255,248,246,0.94)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <button className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(144,111,107,0.2)] bg-white text-primary shadow-sm lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <BrandMark />
          <button className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(144,111,107,0.2)] bg-white text-primary shadow-sm">
            <Search className="h-5 w-5" />
          </button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
            className="inline-flex min-h-14 items-center whitespace-nowrap rounded-full bg-white px-7 py-4 text-base font-semibold text-surface-muted shadow-sm ring-1 ring-[rgba(144,111,107,0.08)] transition hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[rgba(144,111,107,0.12)] bg-[#f5eae6]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-secondary">ChooChoo Chilli</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-surface-muted">
              Homemade chilli jars, bento delivery, and catering with a warm editorial storefront.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-surface-muted">
            <span className="font-semibold text-surface-ink">Explore</span>
            <Link href="/">Home</Link>
            <Link href="/products">Home Made Chilli</Link>
            <Link href="/menu">Bento Sets Delivery</Link>
            <Link href="/catering">Catering</Link>
            <Link href="/cart">Cart</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm text-surface-muted">
            <span className="font-semibold text-surface-ink">Contact</span>
            <a href="https://wa.me/6596570688" target="_blank" rel="noreferrer">WhatsApp us</a>
            <span>Order first, confirm payment later</span>
            <Link href="/catering">Catering enquiries</Link>
            <Link href="/admin" className="mt-4 text-xs text-surface-muted/50 hover:text-surface-muted">Admin login</Link>
          </div>
        </div>
      </footer>
      <a
        href="https://wa.me/6596570688"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_18px_40px_rgba(37,211,102,0.35)] transition hover:scale-105 sm:h-24 sm:w-24"
      >
        <MessageCircle className="h-10 w-10 sm:h-12 sm:w-12" />
      </a>
    </div>
  );
}
