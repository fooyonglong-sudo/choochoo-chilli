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
    slug: "sambal-chilli",
    name: "Sambal Chilli",
    price: 14.5,
    heat: "Hot",
    badge: "Bestseller",
    description: "Slow-cooked sambal with bird's eye chillies and aromatics for a bright, fiery finish.",
    notes: ["Heritage heat", "Small batch", "Mainstream favorite"],
    ingredients: ["Bird's eye chilli", "Shallots", "Garlic", "Shrimp paste", "Palm sugar"],
    palette: "from-[#fff0eb] via-[#ffd2c3] to-[#f29b84]",
    featured: true,
    collection: "Signature jars",
    stockQuantity: 24,
    available: true,
  },
  {
    slug: "belachan-chilli",
    name: "Belachan Chilli",
    price: 15.9,
    heat: "Medium",
    badge: "Classic",
    description: "Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth.",
    notes: ["Umami rich", "Traditional", "Kitchen staple"],
    ingredients: ["Belachan", "Dried chilli", "Garlic", "Onion", "Sugar"],
    palette: "from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/chilli-jars.jpeg",
    stockQuantity: 18,
    available: true,
  },
  {
    slug: "thai-chilli",
    name: "Thai Chilli",
    price: 14.5,
    heat: "Hot",
    badge: "Coming Soon",
    description: "Authentic Thai-style chilli with a bold, fragrant heat. Coming soon — register your interest.",
    notes: ["Thai inspired", "Aromatic", "Coming soon"],
    ingredients: ["Thai chilli", "Lemongrass", "Galangal", "Garlic", "Shallots"],
    palette: "from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]",
    featured: false,
    collection: "Signature jars",
    stockQuantity: 0,
    available: false,
  },
  {
    slug: "hae-bee-hiam",
    name: "Hae Bee Hiam",
    price: 18,
    heat: "Mild",
    badge: "Artisan Choice",
    description: "Crispy dried shrimp relish with sweet spice and a fragrant, crunchy finish.",
    notes: ["Snackable", "Shelf friendly", "Giftable"],
    ingredients: ["Dried shrimp", "Chilli flakes", "Garlic", "Sugar", "Oil"],
    palette: "from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]",
    featured: true,
    collection: "Signature jars",
    image: "/menu/hae-bee-hiam.jpeg",
    stockQuantity: 12,
    available: true,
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
    title: "Family Catering",
    description: "Choose dishes from the PDF for family meals and smaller group orders.",
    cta: "Select Menu",
    category: "Catering",
  },
  {
    title: "Event Catering",
    description: "Bigger tables, special requests, delivery planning, and easy follow-up.",
    cta: "Enquire Now",
    category: "Catering",
  },
];
