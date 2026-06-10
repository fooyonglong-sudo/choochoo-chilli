export type MenuHighlight = {
  slug: string;
  title: string;
  description: string;
  category: string;
  image: string;
};

export type MenuSection = {
  title: string;
  description: string;
  items: string[];
};

export const menuHighlights: MenuHighlight[] = [
  {
    slug: "pen-cai",
    title: "Pen Cai",
    description:
      "Sea cucumber, fish maw, mushrooms, scallops, prawns, roasted duck, roasted pork, abalone, and vegetables.",
    category: "Chinese New Year Specials",
    image: "/menu/hero-pen-cai.jpeg",
  },
  {
    slug: "curry-selection",
    title: "Curry Selection",
    description: "Fish curry, pork rib curry, and chicken curry.",
    category: "Classic mains",
    image: "/menu/curry-tofu.jpeg",
  },
  {
    slug: "seafood",
    title: "Seafood Plates",
    description: "Thai-style steamed fish, chilli crab, pepper crab, garlic salmon, and Thai prawn cake.",
    category: "Seafood",
    image: "/menu/chili-crab.jpeg",
  },
  {
    slug: "zhejiang-pork-rib",
    title: "ZheJiang Pork Rib",
    description: "Pork ribs glazed in a rich Zhejiang-style sauce.",
    category: "Classic mains",
    image: "/menu/zhejiang-pork-rib.jpeg",
  },
  {
    slug: "mixed-vegetables-cabbage",
    title: "Mixed Vegetables (Cabbage)",
    description: "Stir-fried cabbage with vegetables, prepared for sharing plates and private dining trays.",
    category: "Vegetables",
    image: "/menu/mixed-vegetables-cabbage.jpeg",
  },
  {
    slug: "festive-bento",
    title: "Festive Bento Sets",
    description: "Single-serve set menus with clear price points for everyday lunches and events.",
    category: "Bento",
    image: "/menu/bento-set-a.jpeg",
  },
  {
    slug: "home-made-chilli",
    title: "Home-Made Chilli",
    description: "Belacan, Thai Spicy, HaeBeeHiam, and Sambal Chilli from the jar line.",
    category: "Jars",
    image: "/menu/sambal-chilli.jpeg",
  },
];

export const menuSections: MenuSection[] = [
  {
    title: "Chinese New Year Specials",
    description: "Big-table dishes for celebratory orders.",
    items: [
      "Pen Cai (Prosperity Pot)",
      "Stewed Duck with Sea Cucumber, Mushrooms & Abalone",
      "Braised Duck with Chu Hou Sauce & Rose Wine",
    ],
  },
  {
    title: "Curry Selection",
    description: "Hearty curry plates for family and shared dining.",
    items: ["Fish Curry", "Pork Rib Curry", "Chicken Curry"],
  },
  {
    title: "Seafood",
    description: "Seafood dishes with Singapore and Thai influences.",
    items: [
      "Thai-Style Steamed Fish",
      "Steamed Fish - Hong Kong Style",
      "Thai-Style Steam Sotong",
      "Chilli Crab",
      "Pepper Crab",
      "Garlic Salmon",
      "Thai Prawn Cake",
    ],
  },
  {
    title: "Vegetables",
    description: "Comforting vegetable plates and lighter sides.",
    items: [
      "Mixed Vegetables (Cabbage)",
      "Mixed Vegetables (Seasonal)",
      "Mixed Vegetables with Lotus Root",
      "4 Heavenly King (Spicy)",
      "Salad with Smoked Duck",
    ],
  },
  {
    title: "Meat & Poultry",
    description: "Main dishes built for sharing and lunch-box service.",
    items: [
      "Rice Wine Chicken",
      "Sesame Chicken",
      "Stewed Chicken",
      "Sour Plum Duck",
      "Herbal Chicken",
      "Steamed Chicken",
      "White Chicken with rice",
      "Boneless Chicken Wing stuffed with Prawn paste",
    ],
  },
  {
    title: "Pork & Tofu",
    description: "Pork favourites and comfort dishes.",
    items: [
      "Pork ribs with special sauce",
      "Basil Pork",
      "HeiZhou",
      "Roasted Pork",
      "ZheJiang Pork Rib",
      "Stewed Tofu with chicken and salted fish",
      "Rice Wine Chicken Mee Sua",
      "Pork Belly Bao (Kong Bak Bao)",
    ],
  },
  {
    title: "Soups",
    description: "Simple soups to round out the meal.",
    items: [
      "ABC Soup",
      "Old Melon Soup",
      "Lotus Root Soup",
      "Szechuan Veg Soup",
      "Black Bean Peanut Soup",
    ],
  },
];

export function bentoMinimumSettingKey(slug: string) {
  return `bento_minimum_${slug}`;
}

export function parseBentoMinimumOrder(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export const festiveBentoSets = [
  {
    slug: "set-a",
    title: "Set A",
    price: "$13.50",
    minimumOrder: 12,
    image: "/menu/bento-set-a.jpeg",
    items: ["Curry Chicken", "Seafood Tofu", "Stir-Fried Cabbage with Glass Noodles", "Hei Zhou"],
  },
  {
    slug: "set-b",
    title: "Set B",
    price: "$10.00",
    minimumOrder: 15,
    image: "/menu/bento-set-b.jpeg",
    items: [
      "Choice of one: Sesame Chicken with Rice & Old Cucumber Corn Soup",
      "Choice of one: Basil Pork with Rice & Old Cucumber Corn Soup",
    ],
  },
  {
    slug: "set-c",
    title: "Set C",
    price: "$7.50",
    minimumOrder: 15,
    image: "/menu/bento-set-c.jpeg",
    items: ["Sesame Chicken", "Mixed Vegetables", "Onion Egg"],
  },
  {
    slug: "set-d",
    title: "Set D",
    price: "$15.00",
    minimumOrder: 10,
    image: "/menu/bento-set-d.jpeg",
    items: ["Roasted Pork", "Salmon Fish with Garlic", "Smoked Duck Salad", "Garlic Rice"],
  },
  {
    slug: "set-e",
    title: "Set E",
    price: "$15.00",
    minimumOrder: 10,
    image: "/menu/bento-set-e.jpeg",
    items: [
      "Rice Wine Chicken with Mushroom and Fungus",
      "Steam Fish with onion and tomato",
      "Smoked Duck Salad",
      "Lotus Root Soup",
      "Rice",
    ],
  },
  {
    slug: "build-your-own",
    title: "Set F",
    price: "—",
    minimumOrder: 15,
    image: null,
    items: ["Build your own bento — we'll confirm details and price via WhatsApp"],
  },
];

export const jarHighlights = [
  {
    slug: "sambal-chilli-small",
    title: "Sambal Chilli",
    description: "Homestyle sambal in small and large jars.",
    image: "/menu/sambal-chilli.jpeg",
  },
  {
    slug: "belacan-chilli-small",
    title: "Belacan Chilli",
    description: "Savoury belacan chilli in small and large jars.",
    image: "/menu/chilli-jars.jpeg",
  },
  {
    slug: "hae-bee-hiam-small",
    title: "HaeBeeHiam",
    description: "Spicy dried prawn chilli in small and large jars.",
    image: "/menu/hae-bee-hiam.jpeg",
  },
  {
    slug: "thai-spicy-chilli-small",
    title: "Thai Spicy Chilli",
    description: "Thai-style dipping sauce in a small jar.",
    image: "/menu/thai-spicy-chilli.jpeg",
  },
];
