import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import { DEFAULT_SETTINGS } from "../src/lib/settings-defaults";

const db = new PrismaClient();

// Unsplash image helper (matches next.config.mjs remotePatterns).
const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

async function main() {
  console.log("🌱  Seeding Dix Store…");

  // Clean slate (order matters for FK constraints).
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.review.deleteMany();
  await db.inventory.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.customer.deleteMany();
  await db.user.deleteMany();
  await db.admin.deleteMany();
  await db.coupon.deleteMany();
  await db.integration.deleteMany();
  await db.supplier.deleteMany();
  await db.themeConfig.deleteMany();
  await db.settings.deleteMany();

  // --- Admin -----------------------------------------------------------
  await db.admin.create({
    data: {
      email: "admin@dixstore.com",
      name: "Dix Admin",
      passwordHash: hashPassword("admin1234"),
      role: "superadmin",
    },
  });

  // --- Categories ------------------------------------------------------
  const categoryData = [
    {
      name: "Watches",
      slug: "watches",
      description: "Precision timepieces, crafted to last.",
      image: img("1523275335684-37898b6baf30"),
      order: 1,
    },
    {
      name: "Bags",
      slug: "bags",
      description: "Leather goods for the everyday and beyond.",
      image: img("1584917865442-de89df76afd3"),
      order: 2,
    },
    {
      name: "Jewelry",
      slug: "jewelry",
      description: "Fine details that make a statement.",
      image: img("1515562141207-7a88fb7ce338"),
      order: 3,
    },
    {
      name: "Fragrance",
      slug: "fragrance",
      description: "Signature scents, bottled with intent.",
      image: img("1541643600914-78b084683601"),
      order: 4,
    },
    {
      name: "Eyewear",
      slug: "eyewear",
      description: "Frames that frame you.",
      image: img("1572635196237-14b3f281503f"),
      order: 5,
    },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoryData) {
    const created = await db.category.create({ data: c });
    categories[c.slug] = created.id;
  }

  // --- Products --------------------------------------------------------
  type P = {
    name: string;
    price: number;
    compareAtPrice?: number;
    cost?: number;
    description: string;
    category: string;
    images: string[];
    tags: string[];
    stock: number;
    featured?: boolean;
    isNew?: boolean;
    isBestSeller?: boolean;
    rating: number;
    reviewCount: number;
  };

  const products: P[] = [
    {
      name: "Aurum Automatic Watch",
      price: 1290,
      compareAtPrice: 1590,
      cost: 620,
      description:
        "A self-winding automatic movement housed in a brushed 40mm case. Sapphire crystal, 100m water resistance, and a hand-stitched leather strap.",
      category: "watches",
      images: [img("1523275335684-37898b6baf30"), img("1547996160-81dfa63595aa")],
      tags: ["automatic", "leather", "sapphire"],
      stock: 18,
      featured: true,
      isBestSeller: true,
      rating: 4.8,
      reviewCount: 42,
    },
    {
      name: "Noir Chronograph",
      price: 890,
      cost: 410,
      description:
        "Matte black chronograph with a tachymeter bezel and luminous indices. Built for those who measure every moment.",
      category: "watches",
      images: [img("1524592094714-0f0654e20314"), img("1508057198894-247b23fe5ade")],
      tags: ["chronograph", "black", "steel"],
      stock: 25,
      isNew: true,
      rating: 4.6,
      reviewCount: 17,
    },
    {
      name: "Milano Leather Tote",
      price: 640,
      compareAtPrice: 780,
      cost: 280,
      description:
        "Full-grain Italian leather tote with a suede-lined interior and gold-tone hardware. Ages beautifully with use.",
      category: "bags",
      images: [img("1584917865442-de89df76afd3"), img("1590874103328-eac38a683ce7")],
      tags: ["leather", "tote", "italian"],
      stock: 30,
      featured: true,
      isBestSeller: true,
      rating: 4.9,
      reviewCount: 63,
    },
    {
      name: "Weekender Duffel",
      price: 520,
      cost: 240,
      description:
        "A structured weekend companion in waxed canvas and leather trim. Fits a two-night escape with room to spare.",
      category: "bags",
      images: [img("1553062407-98eeb64c6a62"), img("1547949003-9792a18a2601")],
      tags: ["canvas", "travel", "duffel"],
      stock: 22,
      isNew: true,
      rating: 4.5,
      reviewCount: 11,
    },
    {
      name: "Solitaire Gold Ring",
      price: 1450,
      cost: 700,
      description:
        "18k gold band set with a single brilliant-cut stone. Understated, timeless, unmistakably fine.",
      category: "jewelry",
      images: [img("1515562141207-7a88fb7ce338"), img("1605100804763-247f67b3557e")],
      tags: ["gold", "ring", "18k"],
      stock: 12,
      featured: true,
      rating: 5.0,
      reviewCount: 28,
    },
    {
      name: "Pearl Drop Earrings",
      price: 380,
      compareAtPrice: 460,
      cost: 150,
      description:
        "Freshwater pearls suspended from gold-fill hooks. Light enough for every day, refined enough for the evening.",
      category: "jewelry",
      images: [img("1535632066927-ab7c9ab60908"), img("1611652022419-a9419f74343d")],
      tags: ["pearl", "earrings", "gold-fill"],
      stock: 40,
      isBestSeller: true,
      rating: 4.7,
      reviewCount: 34,
    },
    {
      name: "Oud Royale Eau de Parfum",
      price: 240,
      cost: 90,
      description:
        "A warm, resinous oud layered with amber and a whisper of rose. 50ml. Long-lasting, deeply personal.",
      category: "fragrance",
      images: [img("1541643600914-78b084683601"), img("1594035910387-fea47794261f")],
      tags: ["oud", "amber", "unisex"],
      stock: 55,
      featured: true,
      isNew: true,
      rating: 4.8,
      reviewCount: 51,
    },
    {
      name: "Blanc Cotton Eau de Toilette",
      price: 160,
      cost: 60,
      description:
        "Clean musk, white florals, and a soft cedar base. 50ml. The scent of fresh linen and quiet mornings.",
      category: "fragrance",
      images: [img("1592945403244-b3fbafd7f539"), img("1585386959984-a4155224a1ad")],
      tags: ["musk", "floral", "fresh"],
      stock: 48,
      rating: 4.4,
      reviewCount: 19,
    },
    {
      name: "Horizon Acetate Sunglasses",
      price: 210,
      compareAtPrice: 260,
      cost: 85,
      description:
        "Hand-polished acetate frames with polarized lenses and UV400 protection. A modern silhouette that suits most faces.",
      category: "eyewear",
      images: [img("1572635196237-14b3f281503f"), img("1511499767150-a48a237f0083")],
      tags: ["polarized", "acetate", "uv400"],
      stock: 35,
      isBestSeller: true,
      rating: 4.6,
      reviewCount: 23,
    },
    {
      name: "Aviator Titanium Frames",
      price: 290,
      cost: 120,
      description:
        "Lightweight titanium aviators with adjustable nose pads and gradient lenses. Effortless and enduring.",
      category: "eyewear",
      images: [img("1473496169904-658ba7c44d8a"), img("1508296695146-257a814070b4")],
      tags: ["titanium", "aviator", "gradient"],
      stock: 20,
      isNew: true,
      rating: 4.5,
      reviewCount: 9,
    },
  ];

  function slugify(s: string) {
    return s
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  let skuN = 1000;
  for (const p of products) {
    const created = await db.product.create({
      data: {
        name: p.name,
        slug: slugify(p.name),
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        cost: p.cost ?? null,
        sku: `DIX-${skuN++}`,
        images: JSON.stringify(p.images),
        tags: JSON.stringify(p.tags),
        stock: p.stock,
        status: "active",
        featured: p.featured ?? false,
        isNew: p.isNew ?? false,
        isBestSeller: p.isBestSeller ?? false,
        rating: p.rating,
        reviewCount: p.reviewCount,
        categoryId: categories[p.category],
        inventory: {
          create: {
            quantity: p.stock,
            reserved: 0,
            lowStockAt: 5,
            location: "Main Warehouse",
          },
        },
      },
    });

    // A couple of approved reviews per product for social proof.
    await db.review.createMany({
      data: [
        {
          productId: created.id,
          rating: 5,
          title: "Exceeded expectations",
          body: "The craftsmanship is genuinely impressive. Worth every penny.",
          authorName: "Sara M.",
          approved: true,
        },
        {
          productId: created.id,
          rating: p.rating >= 4.7 ? 5 : 4,
          title: "Beautiful piece",
          body: "Arrived quickly and looks even better in person.",
          authorName: "Omar K.",
          approved: true,
        },
      ],
    });
  }

  // --- Customers + a few orders ---------------------------------------
  const allProducts = await db.product.findMany();

  const customerSeed = [
    {
      email: "layla@example.com",
      name: "Layla Hassan",
      phone: "+201000000001",
      city: "Cairo",
      country: "Egypt",
      address: "12 Nile View St",
    },
    {
      email: "yousef@example.com",
      name: "Yousef Adel",
      phone: "+201000000002",
      city: "Alexandria",
      country: "Egypt",
      address: "5 Corniche Rd",
    },
    {
      email: "mona@example.com",
      name: "Mona Farouk",
      phone: "+201000000003",
      city: "Giza",
      country: "Egypt",
      address: "88 Pyramids Ave",
    },
  ];

  const statuses = ["new", "processing", "shipping", "completed"];
  let orderN = 1001;

  for (let i = 0; i < customerSeed.length; i++) {
    const c = customerSeed[i];
    const customer = await db.customer.create({ data: c });

    // Give each customer 1-2 orders.
    const orderCount = i === 0 ? 2 : 1;
    let spent = 0;

    for (let o = 0; o < orderCount; o++) {
      const picks = allProducts
        .slice((i + o) % 3, ((i + o) % 3) + 2)
        .filter(Boolean);
      const items = picks.map((p) => ({
        name: p.name,
        image: (JSON.parse(p.images) as string[])[0] ?? null,
        price: p.price,
        quantity: 1,
        productId: p.id,
      }));
      const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
      const shipping = subtotal > 5000 ? 0 : 50;
      const total = subtotal + shipping;
      spent += total;

      await db.order.create({
        data: {
          orderNumber: `DIX-${orderN++}`,
          status: statuses[(i + o) % statuses.length],
          paymentMethod: "cod",
          paymentStatus: "pending",
          subtotal,
          shipping,
          discount: 0,
          total,
          customerName: c.name,
          customerEmail: c.email,
          customerPhone: c.phone,
          address: c.address,
          city: c.city,
          country: c.country,
          customerId: customer.id,
          items: { create: items },
        },
      });
    }

    await db.customer.update({
      where: { id: customer.id },
      data: { orderCount, totalSpent: spent },
    });
  }

  // --- Coupons ---------------------------------------------------------
  await db.coupon.createMany({
    data: [
      { code: "WELCOME10", type: "percent", value: 10, minSubtotal: 0 },
      { code: "GOLD50", type: "fixed", value: 50, minSubtotal: 400 },
      { code: "FREESHIP", type: "fixed", value: 15, minSubtotal: 100 },
    ],
  });

  // --- Supplier + integrations (placeholders, disabled, no secrets) ----
  await db.supplier.create({
    data: {
      name: "Atelier Wholesale Co.",
      contact: "supply@atelier.example",
      website: "https://atelier.example",
      notes: "Primary leather goods supplier.",
    },
  });

  await db.integration.createMany({
    data: [
      { provider: "safqa", label: "Safqa", enabled: false, config: "{}" },
      { provider: "taager", label: "Taager", enabled: false, config: "{}" },
      {
        provider: "ecom-ai-cloud",
        label: "Ecom AI Cloud",
        enabled: false,
        config: "{}",
      },
      {
        provider: "amazon-affiliate",
        label: "Amazon Affiliate",
        enabled: false,
        config: "{}",
      },
    ],
  });

  // --- Theme + global settings ----------------------------------------
  const d = DEFAULT_SETTINGS;

  await db.themeConfig.create({
    data: {
      name: "default",
      primaryColor: d.theme.primaryColor,
      accentColor: d.theme.accentColor,
      radius: d.theme.radius,
      heroHeadline: d.homepage.hero.headline.en,
      heroSubline: d.homepage.hero.subline.en,
      heroImage: d.homepage.hero.image,
      layout: JSON.stringify(d.homepage.layout),
      active: true,
    },
  });

  // Structured settings — one JSON blob per section. These mirror the shape
  // that getSettings() merges over DEFAULT_SETTINGS, so the admin dashboard
  // has a complete, editable starting point (EGP + Egyptian governorates).
  await db.settings.createMany({
    data: [
      { key: "site", value: JSON.stringify(d.site) },
      { key: "shipping", value: JSON.stringify(d.shipping) },
      { key: "homepage", value: JSON.stringify(d.homepage) },
    ],
  });

  console.log(
    `   Categories: ${categoryData.length}  Products: ${products.length}  Customers: ${customerSeed.length}`
  );
}

main()
  .then(async () => {
    console.log("✅  Seed complete.");
    await db.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌  Seed failed:", e);
    await db.$disconnect();
    process.exit(1);
  });
