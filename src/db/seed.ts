import { db, pool } from "./index";
import { products } from "./schema";

const catalog = [
  {
    slug: "slump-heavyweight-hoodie",
    name: "Slump Heavyweight Hoodie",
    tagline: "The 22oz fleece icon",
    description:
      "Our signature hoodie cut three sizes wider than standard. Garment-dyed, enzyme-washed and built from 22oz brushed fleece that drapes like a blanket and ages like your favorite tee. Dropped shoulders, double-lined hood, kangaroo pocket, ribbed cuffs that actually stay down.",
    priceCents: 9800,
    compareAtCents: 12800,
    category: "Fleece",
    color: "Washed Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/products/slump-hoodie.jpg",
    badge: "Bestseller",
    rating: 4.9,
    reviewCount: 1204,
    fabric: "22oz 480gsm brushed fleece — 100% cotton",
    fit: "Extremely oversized. Boxy body, dropped shoulder, cropped-but-wide body length. Take your normal size.",
    stock: 340,
    featured: true,
  },
  {
    slug: "static-wide-denim",
    name: "Static Wide Denim",
    tagline: "Vintage wash, maximum width",
    description:
      "A true 1998 throwback silhouette. 14oz rigid denim, stone-washed for a lived-in feel, with a 22-inch leg opening and zero taper. Sits relaxed at the waist with a roomy thigh that actually fits thighs. Pre-shrunk, so what you buy is what you keep.",
    priceCents: 8900,
    compareAtCents: null,
    category: "Denim",
    color: "Vintage Wash",
    sizes: ["28", "30", "32", "34", "36", "38"],
    image: "/images/products/static-denim.jpg",
    badge: "Bestseller",
    rating: 4.8,
    reviewCount: 986,
    fabric: "14oz rigid denim, stone-washed — 98% cotton, 2% elastane",
    fit: "Baggy throughout with a straight 22in leg opening. No taper. Size by waist, not by vibes.",
    stock: 280,
    featured: true,
  },
  {
    slug: "drift-cargo-pant",
    name: "Drift Cargo Pant",
    tagline: "Six pockets of pure slack",
    description:
      "Our widest cargo yet. Relaxed rise, full thigh, taper-free stack over the shoe. Ripstop cotton with oversized gusseted utility pockets that swallow a phone, a wallet and a bag of candy. Adjustable hem tabs if you want to fake-cuff them.",
    priceCents: 11200,
    compareAtCents: 14000,
    category: "Bottoms",
    color: "Khaki",
    sizes: ["28", "30", "32", "34", "36", "38"],
    image: "/images/products/drift-cargo.jpg",
    badge: "New",
    rating: 4.7,
    reviewCount: 412,
    fabric: "Ripstop cotton twill — 100% cotton",
    fit: "Relaxed rise, extreme baggy thigh, straight open hem. True to size at the waist.",
    stock: 190,
    featured: true,
  },
  {
    slug: "cloudline-boxy-tee",
    name: "Cloudline Boxy Tee",
    tagline: "The everyday heavy box",
    description:
      "A 280gsm open-end cotton tee with a boxy, truncated silhouette. Slightly cropped, seriously wide, with a thick ribbed collar that won't bacon after three washes. The white tee you can wear to a funeral, a rave or a Tuesday.",
    priceCents: 4200,
    compareAtCents: null,
    category: "Tops",
    color: "Washed Cream",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/products/cloudline-tee.jpg",
    badge: null,
    rating: 4.9,
    reviewCount: 2103,
    fabric: "280gsm open-end cotton jersey",
    fit: "Boxy and slightly cropped. Wide chest, short body. Size up for true SLACK proportions.",
    stock: 520,
    featured: true,
  },
  {
    slug: "meadow-sweatpant",
    name: "Meadow Sweatpant",
    tagline: "Heavy fleece, zero cuffs wasted",
    description:
      "Cut like you borrowed them from the biggest guy at the gym and never gave them back. 400gsm brushed fleece, elastic waist with internal drawcord, open relaxed-fit leg with a subtle stack. The couch-to-bodega uniform.",
    priceCents: 8400,
    compareAtCents: null,
    category: "Fleece",
    color: "Moss",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/products/meadow-sweatpant.jpg",
    badge: null,
    rating: 4.8,
    reviewCount: 1677,
    fabric: "400gsm brushed-back fleece — 100% cotton",
    fit: "Baggy from hip to hem with a gentle taper at the ankle cuff. Elastic waist, true to size.",
    stock: 260,
    featured: false,
  },
  {
    slug: "parachute-work-jacket",
    name: "Parachute Work Jacket",
    tagline: "Storm shell meets workwear",
    description:
      "A two-layer parachute nylon shell cut like a work jacket from another century. Water-resistant, windproof, fully lined, with chest bellows and cavernous hand pockets. Wears like a cloud, looks like you know something the rest of us don't.",
    priceCents: 16800,
    compareAtCents: 21000,
    category: "Outerwear",
    color: "Dark Olive",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/products/parachute-jacket.jpg",
    badge: "New",
    rating: 4.9,
    reviewCount: 238,
    fabric: "2-layer parachute nylon, DWR coated — water resistant",
    fit: "Oversized throughout with a cropped workwear body. Size down for a boxy, up for a cloak.",
    stock: 140,
    featured: true,
  },
  {
    slug: "lowrider-carpenter-pant",
    name: "Lowrider Carpenter Pant",
    tagline: "Hammer loop, no hammers",
    description:
      "Canvas carpenter pants washed until they forgot they were ever new. Baggy straight leg, double-knee reinforcement, side carpenter pocket with a regulation hammer loop (for keys, receipts, dreams). Built to be destroyed beautifully.",
    priceCents: 9400,
    compareAtCents: null,
    category: "Bottoms",
    color: "Washed Tan",
    sizes: ["28", "30", "32", "34", "36", "38"],
    image: "/images/products/lowrider-carpenter.jpg",
    badge: null,
    rating: 4.6,
    reviewCount: 534,
    fabric: "12.5oz garment-washed canvas — 100% cotton",
    fit: "Relaxed rise, baggy straight leg with reinforced knees. Roomy in the thigh, open at the hem.",
    stock: 210,
    featured: false,
  },
  {
    slug: "halfpipe-flannel-shacket",
    name: "Halfpipe Flannel Shacket",
    tagline: "Shirt outside, jacket inside",
    description:
      "A buffalo-check CPO shacket in brushed heavyweight flannel. Boxy camp collar, drop shoulders, chest flap pockets and snap buttons. The layer that makes every SLACK outfit look intentional — because it is.",
    priceCents: 12800,
    compareAtCents: null,
    category: "Outerwear",
    color: "Burgundy / Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/products/halfpipe-flannel.jpg",
    badge: "Low stock",
    rating: 4.7,
    reviewCount: 351,
    fabric: "Heavyweight brushed buffalo flannel — 100% cotton",
    fit: "Boxy camp-collar cut with room for layers underneath. True to size, sleeves run long on purpose.",
    stock: 85,
    featured: false,
  },
];

async function seed() {
  console.log("Seeding SLACK catalog…");
  // Idempotent: safe to re-run on every deploy — existing products (matched
  // by slug) are left untouched, so orders and customer data are never wiped.
  await db.insert(products).values(catalog).onConflictDoNothing({ target: products.slug });
  console.log(`Ensured ${catalog.length} products.`);
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
