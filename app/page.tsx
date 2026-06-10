import Link from "next/link";
import { Download, Facebook, Instagram } from "lucide-react";
import { FoodCarousel } from "@/components/food-carousel";

const traits = [
  { title: "0% Preservatives", body: "Small-batch food made for real meals, not shelf filler." },
  { title: "100% Homemade", body: "Cooked in-house with clear ingredients and familiar flavours." },
  { title: "100% Passion", body: "Warm, personal cooking that feels like home on every plate." },
];

const foodDescriptions: Record<string, string> = {
  "Pen Cai Prosperity Pot": "A festive treasure pot layered with abalone, prawns, roast meats, mushrooms, and rich braised gravy. Deep, savoury, and made for sharing around the table.",
  "Stewed Duck Sea Cucumber Mushrooms Abalone": "Tender duck slow-stewed with sea cucumber, mushrooms, and abalone until every bite soaks up the glossy sauce. Luxurious, comforting, and full of depth.",
  "Braised Duck Chu Hou Sauce Rose Wine": "Duck braised low and slow in fragrant chu hou sauce with a touch of rose wine. Rich, aromatic, and beautifully savoury from skin to bone.",
  "Fish Curry": "Fresh fish simmered in a robust curry gravy with warm spices and a gentle kick. Bright, saucy, and perfect with fluffy rice.",
  "Pork Rib Curry": "Meaty pork ribs cooked until tender in a creamy, spice-laced curry. Hearty, aromatic, and deeply satisfying.",
  "Chicken Curry": "Juicy chicken pieces simmered in a homestyle curry with soft potatoes and fragrant spices. Warm, comforting, and rice-ready.",
  "Spicy Chicken Dish": "Tender chicken cooked with bold chilli heat and savoury homestyle seasoning. Spicy, hearty, and made to pair with rice.",
  "Thai Style Steamed Fish": "Fresh fish steamed gently and lifted with chilli, lime, garlic, and herbs. Light, zesty, and full of clean, bright flavour.",
  "Steamed Fish Hong Kong Style": "Silky steamed fish finished with savoury soy, aromatics, and hot oil. Clean, elegant, and naturally sweet.",
  "Thai Style Steam Sotong": "Tender sotong steamed with Thai-style chilli, lime, and herbs. Springy, tangy, and punchy without feeling heavy.",
  "Chili Crab": "Sweet crab coated in a rich chilli-tomato sauce with just the right heat. Messy, saucy, and worth every finger-licking bite.",
  "Pepper Crab": "Crab tossed in a bold pepper sauce that clings to every shell. Fragrant, fiery, and packed with seafood sweetness.",
  "Garlic Salmon": "Salmon cooked with fragrant garlic for a savoury, buttery finish. Tender, rich, and balanced with clean seafood flavour.",
  "Thai Prawn Cake": "Golden prawn cakes fried until crisp outside and bouncy within. Juicy, aromatic, and perfect for dipping.",
  "Mixed Vegetables Cabbage": "Cabbage stir-fried until sweet and tender with homestyle wok fragrance. Light, comforting, and easy to pair with any main.",
  "Mixed Vegetables Seasonal": "Seasonal vegetables cooked quickly to keep their colour, crunch, and natural sweetness. Fresh, balanced, and table-friendly.",
  "Mixed Vegetables Lotus Root": "Crunchy lotus root and vegetables tossed in a savoury stir-fry. Crisp, earthy, and satisfying without being heavy.",
  "4 Heavenly King Spicy": "Four vegetables wok-fried with chilli for a smoky, savoury bite. Crunchy, spicy, and full of kampung-style comfort.",
  "Salad with Smoked Duck": "Smoked duck served over a refreshing salad for a savoury-meets-crisp contrast. Light, smoky, and nicely balanced.",
  "Rice Wine Chicken": "Chicken simmered with aromatic rice wine, ginger, and warming gravy. Fragrant, tender, and deeply comforting.",
  "Sesame Chicken": "Juicy chicken glazed with nutty sesame fragrance and savoury sauce. Glossy, tender, and familiar in the best way.",
  "Stewed Chicken": "Chicken gently stewed until soft, savoury, and soaked with homestyle gravy. Simple, hearty, and comforting.",
  "Sour Plum Duck": "Duck paired with a tangy sour plum glaze that cuts through the richness beautifully. Sweet, sharp, and appetising.",
  "Herbal Chicken": "Chicken steamed with Chinese herbs for a soothing, aromatic broth. Tender, nourishing, and clean-tasting.",
  "Steamed Chicken": "Chicken steamed gently to keep it juicy, smooth, and naturally sweet. Clean, comforting, and classic.",
  "White Chicken with Rice": "Silky white chicken served with fragrant rice for a familiar comfort plate. Juicy, clean, and easy to love.",
  "Boneless Chicken Wing Prawn Paste": "Boneless wings stuffed with prawn paste, then cooked until savoury and juicy. A fun, flavour-packed bite with seafood sweetness.",
  "Pork Ribs Special Sauce": "Tender pork ribs coated in a sticky house sauce with sweet-savoury depth. Glossy, meaty, and dangerously moreish.",
  "Basil Pork": "Minced pork wok-fried with basil and savoury seasoning for a fragrant, punchy plate. Bold, aromatic, and rice-friendly.",
  "HeiZhou": "A crispy Teochew-style roll packed with savoury filling and fried till golden. Crunchy outside, juicy inside, and made for sharing.",
  "Roasted Pork": "Roasted pork with crackly skin, juicy layers, and deep savoury flavour. Crisp, rich, and crowd-pleasing.",
  "ZheJiang Pork Rib": "Pork ribs glazed in a rich Zhejiang-style sauce with a sweet-savoury shine. Tender, sticky, and full of bold flavour.",
  "Stewed Tofu Chicken Salted Fish": "Soft tofu stewed with chicken and salted fish for a savoury, umami-rich gravy. Silky, hearty, and perfect with rice.",
  "Rice Wine Chicken Mee Sua": "Mee sua served with tender chicken and fragrant rice wine broth. Warm, silky, and deeply comforting.",
  "Kong Bak Bao Buns": "Soft steamed buns ready to cradle rich braised pork belly and savoury fillings. Fluffy, warm, and made for hands-on eating.",
  "Kong Bak Bao Filling": "Braised pork belly cooked until glossy, tender, and full of soy-spiced depth. Rich, savoury, and melt-in-the-mouth.",
  "Kong Bak Bao Vegetables": "Fresh greens prepared to balance the richness of kong bak bao. Crisp, clean, and a welcome bite of freshness.",
  "ABC Soup": "A gentle soup of carrots, potatoes, corn, and pork sweetness. Clear, nourishing, and homely.",
  "Old Melon Soup": "Old cucumber melon simmered into a light, soothing broth. Earthy, clean, and comforting from the first spoonful.",
  "Lotus Root Soup": "Lotus root slow-boiled into a naturally sweet, savoury soup. Crunchy, fragrant, and full of old-school comfort.",
  "Szechuan Veg Soup": "A tangy, savoury soup brightened with preserved Szechuan vegetables. Light, appetising, and great between rich dishes.",
  "Bento Set A": "A complete bento packed with saucy mains, vegetables, and rice for a satisfying meal. Balanced, hearty, and easy to serve.",
  "Bento Set B Sesame Chicken": "Sesame chicken with rice and comforting sides in a tidy lunch-box set. Nutty, savoury, and fuss-free.",
  "Bento Set B Basil Pork": "Fragrant basil pork packed with rice and homestyle sides. Aromatic, savoury, and built for a filling lunch.",
  "Bento Set B Soup": "A warm soup pairing that rounds out the bento with gentle comfort. Light, savoury, and soothing.",
  "Bento Set C": "A simple, satisfying bento with protein, vegetables, egg, and rice. Familiar, balanced, and lunch-ready.",
  "Bento Set D": "A premium bento with roasted pork, salmon, salad, and garlic rice. Rich, colourful, and packed with variety.",
  "Bento Set E": "A hearty bento with rice wine chicken, fish, smoked duck salad, soup, and rice. Comforting, generous, and event-ready.",
  "Bento Set E Soup": "A nourishing soup component that adds warmth to the bento spread. Clean, comforting, and easy to sip.",
  "Belacan Chilli": "Bold belacan chilli with deep shrimp paste aroma and a spicy kick. Punchy, savoury, and made to wake up any meal.",
  "HaeBeeHiam Spicy Dried Prawn Chilli": "Dried prawns cooked down with chilli into a rich, fragrant sambal. Spicy, umami-packed, and addictive with rice or bread.",
  "Thai Spicy Chilli Dipping Sauce": "A bright Thai-style chilli dip with heat, tang, and savoury lift. Fresh, zippy, and perfect for seafood or grilled meats.",
  "Nasi Lemak Bento": "Fragrant coconut rice packed with classic sides and chilli for a complete nasi lemak fix. Rich, spicy, and satisfying.",
  "Thai Lime & Garlic Steamed Fish": "Fresh fish steamed gently with Thai lime, garlic, chilli, and herbs. Bright, zesty, and fragrant with every spoonful of sauce.",
  "Sweet and Sour Pork": "Crispy pork tossed in a glossy sweet-and-sour sauce with peppers and pineapple. Tangy, saucy, and very easy to keep picking at.",
};

const foodTitleOverrides: Record<string, string> = {
  "53_Steamed_Fish_Lime_Chilli.jpeg": "Thai Lime & Garlic Steamed Fish",
  "54_Whole_Steamed_Fish_Chilli_Sauce.jpeg": "Steamed Fish Hong Kong Style",
  "55_Pork_Ribs_Special_Sauce.jpeg": "Sweet and Sour Pork",
};

const foodGallery = [
  "13_Thai_Prawn_Cake.png",
  "01_Pen_Cai_Prosperity_Pot.png",
  "56_Spicy_Chicken_Dish.jpeg",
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
  "52_Nasi_Lemak_Bento.jpeg",
  "53_Steamed_Fish_Lime_Chilli.jpeg",
  "54_Whole_Steamed_Fish_Chilli_Sauce.jpeg",
  "55_Pork_Ribs_Special_Sauce.jpeg",
].map((file) => {
  const title = foodTitleOverrides[file] ?? file
    .replace(/^\d+_/, "")
    .replace(/\.(png|jpe?g)$/i, "")
    .replaceAll("_", " ");

  return {
    file,
    title,
    description: foodDescriptions[title],
  };
});

export default async function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Food gallery</p>
            <h1 className="mt-2 font-display text-4xl tracking-tight text-primary sm:text-5xl">Browse the menu pictures</h1>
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
              Enquire private dining
            </Link>
          </div>
        </div>
        <FoodCarousel items={foodGallery} />
      </section>

      <section className="mx-auto mt-14 max-w-6xl text-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">❤️ Our Story</p>
            <h2 className="mx-auto max-w-5xl font-display text-5xl leading-[0.95] tracking-tight text-primary sm:text-6xl lg:text-7xl">
              At Choo Choo Chilli, everything begins with family.
            </h2>
            <p className="mx-auto max-w-4xl text-lg leading-8 text-surface-muted sm:text-xl">
              What started as a small recipe shared around the dinner table has grown into jars of chilli, hearty bento sets,
              and private dining that bring comfort to homes and gatherings across Singapore.
            </p>
            <p className="mx-auto max-w-4xl text-base leading-7 text-surface-muted sm:text-lg">
              We believe food should be homemade with passion — cooked with care, shared with love, and enjoyed by all
              generations. That’s why we keep things simple: fresh ingredients, authentic flavors, and a storefront designed
              to make ordering easy for everyone.
            </p>
            <p className="mx-auto max-w-4xl text-base leading-7 text-surface-muted sm:text-lg">
              Whether you’re picking up a jar for your kitchen, ordering a bento for lunch, or planning a celebration,
              Choo Choo Chilli is here to serve warmth, flavor, and a touch of home.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/products" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Home Made Chilli
            </Link>
            <Link href="/menu" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Bento Sets Delivery
            </Link>
            <Link href="/catering" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Private dining
            </Link>
          </div>

          <div className="mx-auto grid max-w-5xl gap-3 sm:grid-cols-3">
            {traits.map((trait) => (
              <article key={trait.title} className="rounded-[1.5rem] bg-white p-5 shadow-sm ring-1 ring-[rgba(144,111,107,0.08)]">
                <p className="text-base font-black uppercase tracking-[0.16em] text-primary sm:text-lg">{trait.title}</p>
                <p className="mt-2 text-sm leading-6 text-surface-muted">{trait.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Home Made Chilli</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Small-batch jars for everyday meals.</h2>
            <p className="mt-4 max-w-xl leading-7 text-surface-muted">
              Choose Sambal, Belacan, HaeBeeHiam, or Thai Spicy Chilli, then head straight to cart.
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
