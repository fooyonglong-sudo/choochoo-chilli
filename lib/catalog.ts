export type Product = {
  slug: string;
  name: string;
  price: number;
  heat: "Mild" | "Medium" | "Hot" | "Inferno";
  badge: string;
  description: string;
  notes: string[];
  ingredients: string[];
  palette: string;
  featured: boolean;
  collection: string;
  image?: string;
  stockQuantity: number;
  available: boolean;
};

export const products: Product[] = [
  {
    slug: "belacan-chilli-small",
    name: "Belacan Chilli Small (100g)",
    price: 5.0,
    heat: "Hot",
    badge: "Classic",
    description: "Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. 100g jar.",
    notes: ["Umami rich", "Traditional", "Kitchen staple"],
    ingredients: ["Dried Shrimp Paste", "Chilli"],
    palette: "from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/chilli-jars.jpeg",
    stockQuantity: 20,
    available: true,
  },
  {
    slug: "belacan-chilli-big",
    name: "Belacan Chilli Big (200g)",
    price: 9.0,
    heat: "Hot",
    badge: "Value",
    description: "Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. 200g jar.",
    notes: ["Umami rich", "Traditional", "Kitchen staple"],
    ingredients: ["Dried Shrimp Paste", "Chilli"],
    palette: "from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/chilli-jars.jpeg",
    stockQuantity: 18,
    available: true,
  },
  {
    slug: "hae-bee-hiam-small",
    name: "HaeBeeHiam (Spicy Dried Prawn Chilli) Small (120g)",
    price: 6.0,
    heat: "Mild",
    badge: "Artisan Choice",
    description: "Crispy dried shrimp relish with deep umami, sweet spice and a fragrant, crunchy finish. 120g jar.",
    notes: ["Snackable", "Shelf friendly", "Giftable"],
    ingredients: ["Dried Chilli", "Big Chilli", "Dried Shrimp Paste", "Candle Nut", "Shallot", "Garlic", "Dried Prawn", "Palm Sugar"],
    palette: "from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/hae-bee-hiam.jpeg",
    stockQuantity: 12,
    available: true,
  },
  {
    slug: "hae-bee-hiam-big",
    name: "HaeBeeHiam (Spicy Dried Prawn Chilli) Big (240g)",
    price: 10.0,
    heat: "Mild",
    badge: "Artisan Choice",
    description: "Crispy dried shrimp relish with deep umami, sweet spice and a fragrant, crunchy finish. 240g jar.",
    notes: ["Snackable", "Shelf friendly", "Giftable"],
    ingredients: ["Dried Chilli", "Big Chilli", "Dried Shrimp Paste", "Candle Nut", "Shallot", "Garlic", "Dried Prawn", "Palm Sugar"],
    palette: "from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/hae-bee-hiam.jpeg",
    stockQuantity: 12,
    available: true,
  },
  {
    slug: "thai-spicy-chilli-small",
    name: "Thai Spicy Chilli Dipping Sauce (120g)",
    price: 4.0,
    heat: "Hot",
    badge: "Thai Inspired",
    description: "Authentic Thai-style chilli dipping sauce with bold, fragrant heat. 120g jar.",
    notes: ["Thai inspired", "Aromatic", "Great for dipping"],
    ingredients: ["Green Chilli", "Red Chilli", "Garlic", "Fish Sauce", "Lime Juice", "Cilantro"],
    palette: "from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]",
    featured: false,
    collection: "Signature jars",
    image: "/menu/thai-spicy-chilli.jpeg",
    stockQuantity: 15,
    available: true,
  },
  {
    slug: "sambal-chilli-small",
    name: "Sambal Chilli Small (100g)",
    price: 5.0,
    heat: "Medium",
    badge: "Homestyle",
    description: "Bold Singaporean sambal with layered chilli heat, shallots and shrimp paste. 100g jar.",
    notes: ["Bold & spicy", "Homestyle", "Versatile"],
    ingredients: ["Shallot", "Garlic", "Red Chilli", "Dried Chilli", "Chilli Padi", "Dried Shrimp Paste", "Sugar"],
    palette: "from-[#ffe8e8] via-[#ffb3b3] to-[#f07070]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/sambal-chilli.jpeg",
    stockQuantity: 15,
    available: true,
  },
  {
    slug: "sambal-chilli-big",
    name: "Sambal Chilli Big (200g)",
    price: 9.0,
    heat: "Medium",
    badge: "Homestyle",
    description: "Bold Singaporean sambal with layered chilli heat, shallots and shrimp paste. 200g jar.",
    notes: ["Bold & spicy", "Homestyle", "Versatile"],
    ingredients: ["Shallot", "Garlic", "Red Chilli", "Dried Chilli", "Chilli Padi", "Dried Shrimp Paste", "Sugar"],
    palette: "from-[#ffe8e8] via-[#ffb3b3] to-[#f07070]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/sambal-chilli.jpeg",
    stockQuantity: 15,
    available: true,
  },
];

export type BentoSet = {
  slug: string;
  title: string;
  price: number;
  items: string[];
  category: "Bento";
};

export const bentoSets: BentoSet[] = [
  {
    slug: "bento-set-a",
    title: "Set A",
    price: 13.5,
    items: ["Curry Chicken 🌶", "Seafood Tofu", "Stir-Fried Cabbage with Glass Noodles", "Hei Zhou"],
    category: "Bento",
  },
  {
    slug: "bento-set-b",
    title: "Set B",
    price: 10.0,
    items: [
      "Choice of: Sesame Chicken with Rice & Old Cucumber Corn Soup",
      "OR: Basil Pork with Rice 🌶 & Old Cucumber Corn Soup",
    ],
    category: "Bento",
  },
  {
    slug: "bento-set-c",
    title: "Set C",
    price: 7.5,
    items: ["Sesame Chicken", "Mixed Vegetables", "Onion Egg"],
    category: "Bento",
  },
  {
    slug: "bento-set-d",
    title: "Set D",
    price: 15.0,
    items: ["Roasted Pork", "Salmon Fish with Garlic", "Smoked Duck Salad", "Garlic Rice"],
    category: "Bento",
  },
  {
    slug: "bento-set-e",
    title: "Set E",
    price: 15.0,
    items: [
      "Rice Wine Chicken with Mushroom and Fungus",
      "Steam Fish with Onion and Tomato",
      "Smoked Duck Salad",
      "Lotus Root Soup",
      "Rice",
    ],
    category: "Bento",
  },
];

export const cateringOffers = [
  {
    title: "Bento Sets Delivery",
    description: "Single-serve meals with clear quantities, delivery date, and dietary notes.",
    cta: "Choose Bento",
    category: "Bento",
  },
  {
    title: "Family Private Dining",
    description: "Choose dishes from the PDF for family meals and smaller group orders.",
    cta: "Select Menu",
    category: "Private dining",
  },
  {
    title: "Event Private Dining",
    description: "Bigger tables, special requests, delivery planning, and easy follow-up.",
    cta: "Enquire Now",
    category: "Private dining",
  },
];
