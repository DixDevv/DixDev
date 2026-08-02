// Pure settings types + defaults — NO server-only imports, so this module is
// safe to import from anywhere: the seed script (tsx), client code, and the
// server-only settings loader (src/lib/settings.ts) alike.

import { EGYPT_GOVERNORATES, type Governorate } from "./egypt";

export type Lang = "ar" | "en";

/** A short marketing string editable in both languages. */
export type Bilingual = { ar: string; en: string };

export type ValueProp = { icon: string; title: Bilingual; body: Bilingual };

export type SiteSettings = {
  site: {
    name: string;
    title: Bilingual;
    description: Bilingual;
    logoUrl: string;
    faviconUrl: string;
    textLogo: Bilingual;
    supportEmail: string;
    phone: string;
    whatsapp: string;
    address: Bilingual;
    social: { instagram: string; facebook: string; tiktok: string; x: string };
    currency: string; // "EGP"
    defaultLang: Lang;
  };
  shipping: {
    governorates: Governorate[];
    freeShippingThreshold: number; // EGP; 0 disables
    flatRateFallback: number;
  };
  homepage: {
    hero: {
      headline: Bilingual;
      subline: Bilingual;
      ctaLabel: Bilingual;
      image: string;
    };
    trustBadges: Bilingual[];
    valueProps: ValueProp[];
    newsletter: { title: Bilingual; body: Bilingual };
    layout: string[];
  };
  theme: {
    primaryColor: string;
    accentColor: string;
    radius: string;
    defaultMode: "light" | "dark";
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    name: "Dix Store",
    title: {
      ar: "ديكس ستور — فخامة مصرية",
      en: "Dix Store — Luxury, Curated",
    },
    description: {
      ar: "متجر فخامة مصري: ساعات، شنط، مجوهرات، عطور، ونظارات مختارة بعناية.",
      en: "An Egyptian luxury marketplace: watches, bags, jewelry, fragrance, and eyewear.",
    },
    logoUrl: "",
    faviconUrl: "",
    textLogo: { ar: "ديكس ستور", en: "Dix Store" },
    supportEmail: "care@dixstore.online",
    phone: "+20 100 000 0000",
    whatsapp: "+20 100 000 0000",
    address: { ar: "القاهرة، مصر", en: "Cairo, Egypt" },
    social: {
      instagram: "https://instagram.com/dixstore",
      facebook: "https://facebook.com/dixstore",
      tiktok: "https://tiktok.com/@dixstore",
      x: "",
    },
    currency: "EGP",
    defaultLang: "ar",
  },
  shipping: {
    governorates: EGYPT_GOVERNORATES,
    freeShippingThreshold: 5000,
    flatRateFallback: 80,
  },
  homepage: {
    hero: {
      headline: {
        ar: "قطع خالدة، مختارة لك",
        en: "Timeless pieces, curated for you",
      },
      subline: {
        ar: "متجر فخامة مبني على الحرفية والاهتمام — شحن لكل محافظات مصر والدفع عند الاستلام.",
        en: "A premium marketplace built on craft and care — nationwide shipping and cash on delivery.",
      },
      ctaLabel: { ar: "تسوّق الآن", en: "Shop now" },
      image:
        "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1600&q=80",
    },
    trustBadges: [
      { ar: "شحن لكل مصر", en: "Nationwide shipping" },
      { ar: "الدفع عند الاستلام", en: "Cash on delivery" },
      { ar: "منتجات أصلية", en: "Authentic products" },
      { ar: "إرجاع خلال ١٤ يوم", en: "14-day returns" },
    ],
    valueProps: [
      {
        icon: "truck",
        title: { ar: "شحن سريع", en: "Fast shipping" },
        body: {
          ar: "توصيل لكل محافظات مصر بأسعار واضحة.",
          en: "Delivery to every Egyptian governorate at clear rates.",
        },
      },
      {
        icon: "shield",
        title: { ar: "دفع آمن", en: "Secure payment" },
        body: {
          ar: "ادفع عند الاستلام بكل اطمئنان.",
          en: "Pay cash on delivery with peace of mind.",
        },
      },
      {
        icon: "sparkles",
        title: { ar: "جودة مختارة", en: "Curated quality" },
        body: {
          ar: "كل قطعة مختارة بعناية للحرفية والتفاصيل.",
          en: "Every piece chosen for craft and detail.",
        },
      },
      {
        icon: "headset",
        title: { ar: "دعم ودود", en: "Friendly support" },
        body: {
          ar: "فريقنا موجود لمساعدتك في أي وقت.",
          en: "Our team is here to help anytime.",
        },
      },
    ],
    newsletter: {
      title: { ar: "انضم لعائلة ديكس", en: "Join the Dix family" },
      body: {
        ar: "اشترك لتصلك العروض والوصول المبكر للتشكيلات الجديدة.",
        en: "Subscribe for offers and early access to new collections.",
      },
    },
    layout: [
      "hero",
      "categories",
      "featured",
      "new",
      "bestsellers",
      "reviews",
      "newsletter",
    ],
  },
  theme: {
    primaryColor: "#0C0A09",
    accentColor: "#C8A54B",
    radius: "0.9rem",
    defaultMode: "light",
  },
};
