import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// A small demo catalogue so the store looks alive immediately. Thumbnails use
// picsum.photos placeholders — replace imageUrl values from the admin panel.
const products = [
  {
    slug: "aurora-wireless-headphones",
    name: "Aurora Wireless Headphones",
    description:
      "Over-ear wireless headphones with active noise cancellation and 30-hour battery life. Plush memory-foam earcups for all-day comfort.",
    priceCents: 12900,
    imageUrl: "https://picsum.photos/seed/headphones/800/800",
    category: "Audio",
    stock: 40,
  },
  {
    slug: "nimbus-mechanical-keyboard",
    name: "Nimbus Mechanical Keyboard",
    description:
      "A compact 75% hot-swappable mechanical keyboard with tactile switches, PBT keycaps and per-key RGB lighting.",
    priceCents: 8900,
    imageUrl: "https://picsum.photos/seed/keyboard/800/800",
    category: "Accessories",
    stock: 75,
  },
  {
    slug: "terra-insulated-bottle",
    name: "Terra Insulated Bottle 750ml",
    description:
      "Double-wall vacuum insulated stainless steel bottle. Keeps drinks cold for 24 hours or hot for 12. Leak-proof lid.",
    priceCents: 2999,
    imageUrl: "https://picsum.photos/seed/bottle/800/800",
    category: "Outdoors",
    stock: 200,
  },
  {
    slug: "lumen-desk-lamp",
    name: "Lumen LED Desk Lamp",
    description:
      "Dimmable LED desk lamp with adjustable colour temperature, a USB charging port and a sturdy weighted base.",
    priceCents: 4500,
    imageUrl: "https://picsum.photos/seed/lamp/800/800",
    category: "Home",
    stock: 60,
  },
  {
    slug: "voyage-weekender-bag",
    name: "Voyage Weekender Bag",
    description:
      "Water-resistant canvas weekender with a padded laptop sleeve, shoe compartment and detachable shoulder strap.",
    priceCents: 15900,
    imageUrl: "https://picsum.photos/seed/bag/800/800",
    category: "Bags",
    stock: 25,
  },
  {
    slug: "pulse-fitness-tracker",
    name: "Pulse Fitness Tracker",
    description:
      "Slim fitness band with heart-rate and sleep tracking, 7-day battery, and a bright always-on AMOLED display.",
    priceCents: 6900,
    imageUrl: "https://picsum.photos/seed/tracker/800/800",
    category: "Wearables",
    stock: 120,
  },
  {
    slug: "cobble-ceramic-mug-set",
    name: "Cobble Ceramic Mug Set (4)",
    description:
      "Set of four hand-glazed stoneware mugs in mixed earth tones. Dishwasher and microwave safe. 350ml each.",
    priceCents: 3900,
    imageUrl: "https://picsum.photos/seed/mugs/800/800",
    category: "Home",
    stock: 90,
  },
  {
    slug: "drift-sunglasses",
    name: "Drift Polarised Sunglasses",
    description:
      "Lightweight polarised sunglasses with UV400 protection and a scratch-resistant coating. Includes a hard case.",
    priceCents: 5900,
    imageUrl: "https://picsum.photos/seed/sunglasses/800/800",
    category: "Accessories",
    stock: 150,
  },
];

async function main() {
  console.log("Seeding products…");
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
