// Local shopping assistant — intent detection + templated answers, grounded in
// the real catalogue (via semanticSearch) and live store settings. No model,
// no external API: it classifies the message with keyword/heuristic rules and
// composes a bilingual reply plus optional product suggestions.

import "server-only";
import type { ProductView } from "@/lib/types";
import type { SiteSettings } from "@/lib/settings-defaults";
import { getSettings } from "@/lib/settings";
import { semanticSearch } from "./search";
import { tokenize } from "./tokenize";

export type Lang = "ar" | "en";

export interface AssistantReply {
  reply: string;
  products: ProductView[];
  intent: string;
}

type Intent =
  | "greeting"
  | "shipping"
  | "payment"
  | "returns"
  | "contact"
  | "thanks"
  | "search";

// Keyword banks per intent (bilingual). First match wins, in listed order.
const INTENT_KEYWORDS: Record<Exclude<Intent, "search">, string[]> = {
  greeting: [
    "hi", "hello", "hey", "salam", "سلام", "مرحبا", "اهلا", "أهلا", "ازيك",
    "صباح", "مساء",
  ],
  shipping: [
    "shipping", "delivery", "deliver", "ship", "arrive", "شحن", "توصيل",
    "التوصيل", "الشحن", "يوصل", "توصلوا", "محافظ",
  ],
  payment: [
    "pay", "payment", "cod", "cash", "visa", "card", "دفع", "الدفع", "فلوس",
    "كاش", "فيزا", "استلام",
  ],
  returns: [
    "return", "refund", "exchange", "warranty", "ارجاع", "إرجاع", "استرجاع",
    "استبدال", "ضمان",
  ],
  contact: [
    "contact", "phone", "call", "whatsapp", "email", "support", "تواصل",
    "اتصال", "رقم", "واتس", "ايميل", "دعم", "خدمة",
  ],
  thanks: ["thanks", "thank", "شكرا", "شكراً", "متشكر", "تسلم"],
};

function detectIntent(message: string): Intent {
  const tokens = new Set(tokenize(message));
  const lower = message.toLowerCase();
  const has = (kw: string) =>
    tokens.has(kw) || lower.includes(kw) || message.includes(kw);

  for (const intent of Object.keys(INTENT_KEYWORDS) as Array<
    Exclude<Intent, "search">
  >) {
    if (INTENT_KEYWORDS[intent].some(has)) return intent;
  }
  return "search";
}

const money = (settings: SiteSettings, n: number) =>
  new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: settings.site.currency || "EGP",
    maximumFractionDigits: 0,
  }).format(n);

function answer(
  intent: Intent,
  lang: Lang,
  settings: SiteSettings
): string {
  const ar = lang === "ar";
  const s = settings.site;
  const ship = settings.shipping;

  switch (intent) {
    case "greeting":
      return ar
        ? `أهلاً بيك في ${s.textLogo.ar} 👋 أنا مساعدك الذكي. تحب تدوّر على إيه النهاردة؟`
        : `Welcome to ${s.textLogo.en} 👋 I'm your smart assistant. What are you looking for today?`;
    case "shipping":
      return ar
        ? `بنشحن لكل محافظات مصر 🚚 سعر الشحن بيتحدد حسب المحافظة، و${
            ship.freeShippingThreshold > 0
              ? `الشحن مجاني للطلبات فوق ${money(settings, ship.freeShippingThreshold)}.`
              : "بيظهر في صفحة الدفع."
          } الدفع عند الاستلام متاح.`
        : `We ship to every governorate in Egypt 🚚 The rate depends on your governorate${
            ship.freeShippingThreshold > 0
              ? `, and shipping is free on orders over ${money(settings, ship.freeShippingThreshold)}.`
              : "."
          } Cash on delivery is available.`;
    case "payment":
      return ar
        ? "الدفع عند الاستلام (كاش) متاح لكل الطلبات في مصر 💵 بتدفع لما الطلب يوصلك."
        : "Cash on delivery is available on all orders in Egypt 💵 You pay when your order arrives.";
    case "returns":
      return ar
        ? "عندك ١٤ يوم للإرجاع أو الاستبدال لو المنتج مش مطابق لتوقعاتك ✅ تواصل معانا وهنساعدك."
        : "You have 14 days to return or exchange if a product isn't right ✅ Just reach out and we'll help.";
    case "contact":
      return ar
        ? `تقدر تتواصل معانا على واتساب ${s.whatsapp} أو تليفون ${s.phone}${
            s.supportEmail ? ` أو إيميل ${s.supportEmail}` : ""
          } 📞`
        : `Reach us on WhatsApp ${s.whatsapp} or phone ${s.phone}${
            s.supportEmail ? ` or email ${s.supportEmail}` : ""
          } 📞`;
    case "thanks":
      return ar
        ? "العفو 🌟 لو محتاج أي حاجة تانية أنا موجود."
        : "You're welcome 🌟 I'm here if you need anything else.";
    default:
      return ar
        ? "دي بعض الاقتراحات اللي ممكن تعجبك 👇"
        : "Here are a few picks you might like 👇";
  }
}

/**
 * Answer a shopper message. For most intents we return a templated reply; for
 * product-seeking messages we also run semantic search and attach matches.
 */
export async function assist(
  message: string,
  lang: Lang = "ar"
): Promise<AssistantReply> {
  const settings = await getSettings();
  const trimmed = message.trim();
  if (!trimmed) {
    return {
      reply: answer("greeting", lang, settings),
      products: [],
      intent: "greeting",
    };
  }

  const intent = detectIntent(trimmed);
  let products: ProductView[] = [];

  // For search intent — and as a helpful extra for greetings — surface products.
  if (intent === "search") {
    const hits = await semanticSearch(trimmed, 4);
    products = hits.map((h) => h.product);
    if (products.length === 0) {
      return {
        reply:
          lang === "ar"
            ? "مالقيتش منتج مطابق بالظبط 🤔 جرّب كلمة تانية، أو قوللي نوع المنتج اللي بتدوّر عليه."
            : "I couldn't find an exact match 🤔 Try different words, or tell me the type of product you want.",
        products: [],
        intent,
      };
    }
  }

  return { reply: answer(intent, lang, settings), products, intent };
}
