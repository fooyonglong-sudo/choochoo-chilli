import Link from "next/link";
import { Download, Facebook, Instagram } from "lucide-react";
import { FoodCarousel } from "@/components/food-carousel";

const traits = [
  { title: "0% Preservatives", body: "Small-batch food made for real meals, not shelf filler." },
  { title: "100% Homemade", body: "Cooked in-house with clear ingredients and familiar flavours." },
  { title: "100% Passion", body: "Warm, personal cooking that feels like home on every plate." },
];

const paths = [
  {
    title: "Home Made Chilli",
    description: "Choose your jars, check stock, and go straight to PayLah checkout.",
    href: "/products",
    cta: "Shop chilli jars",
  },
  {
    title: "Bento Sets Delivery",
    description: "Choose a set, quantity, delivery date, and dietary details in one simple enquiry.",
    href: "/menu",
    cta: "Browse bento sets",
  },
  {
    title: "Catering",
    description: "Pick dishes from the PDF menu, tell us the pax, and submit a clear enquiry.",
    href: "/catering",
    cta: "Enquire catering",
  },
];

const foodGallery = [
  "01_Pen_Cai_Prosperity_Pot.png",
  "02_Stewed_Duck_Sea_Cucumber_Mushrooms_Abalone.png",
  "03_Braised_Duck_Chu_Hou_Sauce_Rose_Wine.png",
  "04_Fish_Curry.png",
  "05_Pork_Rib_Curry.png",
  "06_Chicken_Curry.png",
  "07_Thai_Style_Steamed_Fish.png",
  "08_Steamed_Fish_Hong_Kong_Style.png",
  "09_Thai_Style_Steam_Sotong.png",
  "10_Chili_Crab.png",
  "11_Pepper_Crab.png",
  "12_Garlic_Salmon.png",
  "13_Thai_Prawn_Cake.png",
  "14_Mixed_Vegetables_Cabbage.png",
  "15_Mixed_Vegetables_Seasonal.png",
  "16_Mixed_Vegetables_Lotus_Root.png",
  "17_4_Heavenly_King_Spicy.png",
  "18_Salad_with_Smoked_Duck.png",
  "19_Rice_Wine_Chicken.png",
  "20_Sesame_Chicken.png",
  "21_Stewed_Chicken.png",
  "22_Sour_Plum_Duck.png",
  "23_Herbal_Chicken.png",
  "24_Steamed_Chicken.png",
  "25_White_Chicken_with_Rice.png",
  "26_Boneless_Chicken_Wing_Prawn_Paste.png",
  "27_Pork_Ribs_Special_Sauce.png",
  "28_Basil_Pork.png",
  "29_HeiZhou.png",
  "30_Roasted_Pork.png",
  "31_ZheJiang_Pork_Rib.png",
  "32_Stewed_Tofu_Chicken_Salted_Fish.png",
  "33_Rice_Wine_Chicken_Mee_Sua.png",
  "34_Kong_Bak_Bao_Buns.png",
  "35_Kong_Bak_Bao_Filling.png",
  "36_Kong_Bak_Bao_Vegetables.png",
  "37_ABC_Soup.png",
  "38_Old_Melon_Soup.png",
  "39_Lotus_Root_Soup.png",
  "40_Szechuan_Veg_Soup.png",
  "41_Bento_Set_A.png",
  "42_Bento_Set_B_Sesame_Chicken.png",
  "43_Bento_Set_B_Basil_Pork.png",
  "44_Bento_Set_B_Soup.png",
  "45_Bento_Set_C.png",
  "46_Bento_Set_D.png",
  "47_Bento_Set_E.png",
  "48_Bento_Set_E_Soup.png",
  "49_Belacan_Chilli.png",
  "50_HaeBeeHiam_Spicy_Dried_Prawn_Chilli.png",
  "51_Thai_Spicy_Chilli_Dipping_Sauce.png",
].map((file) => ({
  file,
  title: file
    .replace(/^\d+_/, "")
    .replace(/\.png$/, "")
    .replaceAll("_", " "),
}));

export default async function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">❤️ Our Story</p>
            <h1 className="max-w-4xl font-display text-5xl leading-[0.95] tracking-tight text-primary sm:text-6xl lg:text-7xl">
              At ChooChoo Chilli, everything begins with family.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-surface-muted sm:text-xl">
              What started as a small recipe shared around the dinner table has grown into jars of chilli, hearty bento sets,
              and catering that bring comfort to homes and gatherings across Singapore.
            </p>
            <p className="max-w-2xl text-base leading-7 text-surface-muted sm:text-lg">
              We believe food should be homemade with passion — cooked with care, shared with love, and enjoyed by all
              generations. That’s why we keep things simple: fresh ingredients, authentic flavors, and a storefront designed
              to make ordering easy for everyone.
            </p>
            <p className="max-w-2xl text-base leading-7 text-surface-muted sm:text-lg">
              Whether you’re picking up a jar for your kitchen, ordering a bento for lunch, or planning a celebration,
              ChooChoo Chilli is here to serve warmth, flavor, and a touch of home.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Home Made Chilli
            </Link>
            <Link href="/menu" className="rounded-full bg-white px-7 py-4 text-base font-semibold text-primary shadow-sm ring-1 ring-[rgba(144,111,107,0.16)]">
              Bento Sets Delivery
            </Link>
            <Link href="/catering" className="rounded-full border border-[rgba(144,111,107,0.2)] bg-[#fff8f6] px-7 py-4 text-base font-semibold text-primary">
              Catering
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {traits.map((trait) => (
              <article key={trait.title} className="rounded-[1.5rem] bg-white p-5 shadow-sm ring-1 ring-[rgba(144,111,107,0.08)]">
                <p className="text-base font-black uppercase tracking-[0.16em] text-primary sm:text-lg">{trait.title}</p>
                <p className="mt-2 text-sm leading-6 text-surface-muted">{trait.body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#f8dbc9] via-[#f7a77d] to-[#8b1b10] p-5 shadow-glow sm:p-6">
          <div className="rounded-[2rem] bg-[#2d1f1a] p-5 text-white sm:p-6">
            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.32em] text-white/55">
              <span>Featured launch collection</span>
              <span>Live</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <article className="rounded-[1.5rem] bg-white/10 p-4">
                <div className="overflow-hidden rounded-[1.25rem] bg-[#fff7f2]">
                  <img
                    src="/menu/sambal-chilli.jpeg"
                    alt="Sambal Chilli jars"
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-contain p-3"
                  />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">Home Made Chilli</p>
                <h2 className="mt-2 text-2xl font-black">Small & large jars</h2>
                <p className="mt-2 text-sm leading-6 text-white/75">Belacan, Sambal, and HaeBeeHiam with small and large prices.</p>
              </article>
              <article className="rounded-[1.5rem] bg-white/10 p-4">
                <div className="overflow-hidden rounded-[1.25rem] bg-[#fff7f2]">
                  <img
                    src="/menu/thai-spicy-chilli.jpeg"
                    alt="Thai Spicy Chilli jars"
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-contain p-3"
                  />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">Thai Spicy Chilli</p>
                <h2 className="mt-2 text-2xl font-black">Small jar only</h2>
                <p className="mt-2 text-sm leading-6 text-white/75">Thai Spicy Chilli Dipping Sauce, 120g small jar.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Simple ordering</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Three ways to buy</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-surface-muted">Keep the journey obvious: jars, bento delivery, and catering.</p>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {paths.map((path) => (
            <article key={path.title} className="rounded-[1.75rem] bg-[#f8ede8] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Order path</p>
              <h3 className="mt-2 font-display text-3xl text-primary">{path.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-muted">{path.description}</p>
              <Link
                href={path.href}
                className="mt-6 inline-flex min-h-14 items-center rounded-full bg-primary px-6 text-base font-semibold text-white"
              >
                {path.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Food gallery</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Browse the menu pictures</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/menu/home-cooked-food-menu.pdf"
              download
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary shadow-sm ring-1 ring-[rgba(144,111,107,0.16)]"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
            <Link href="/catering" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white">
              Enquire catering
            </Link>
          </div>
        </div>
        <FoodCarousel items={foodGallery} />
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Home Made Chilli</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Small-batch jars for everyday meals.</h2>
            <p className="mt-4 max-w-xl leading-7 text-surface-muted">
              Choose Sambal, Belacan, HaeBeeHiam, or Thai Spicy Chilli, then head straight to cart. The jar page keeps
              small and large options clear so ordering stays simple.
            </p>
            <Link href="/products" className="mt-6 inline-flex min-h-14 items-center rounded-full bg-primary px-6 text-base font-semibold text-white">
              Shop chilli jars
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="overflow-hidden rounded-[1.75rem] bg-[#fff8f4] p-3 shadow-sm">
              <img
                src="/menu/sambal-chilli.jpeg"
                alt="Sambal Chilli jars"
                loading="lazy"
                decoding="async"
                className="h-56 w-full object-contain"
              />
            </article>
            <article className="overflow-hidden rounded-[1.75rem] bg-[#fff8f4] p-3 shadow-sm">
              <img
                src="/menu/thai-spicy-chilli.jpeg"
                alt="Thai Spicy Chilli jars"
                loading="lazy"
                decoding="async"
                className="h-56 w-full object-contain"
              />
            </article>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Stay updated</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">
              Sign up for new menus, promotions, and updates.
            </h2>
            <p className="mt-4 max-w-xl text-surface-muted">
              Keep it simple: one name, one email, and no clutter.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="https://www.facebook.com/choochoochilli/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary"
                aria-label="Facebook"
              >
                <Facebook className="h-6 w-6" />
              </a>
              <a
                href="https://www.instagram.com/choochoochilli/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary"
                aria-label="Instagram"
              >
                <Instagram className="h-6 w-6" />
              </a>
            </div>
          </div>
          <form action="/api/newsletter/subscribe" method="post" className="grid gap-4 rounded-[1.5rem] bg-[#f8ede8] p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="name"
                placeholder="Your name"
                className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email address"
                className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
            </div>
            <p className="text-sm leading-6 text-surface-muted">
              New menus, updates, and promotions only.
            </p>
            <button type="submit" className="min-h-14 rounded-full bg-primary px-6 text-base font-semibold text-white">
              Sign me up
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
