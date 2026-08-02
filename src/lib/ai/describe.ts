// Pure, dependency-free product-copy generator. No server-only import and no
// DB access, so it's safe to call from an API route or the seed script alike.
// Template-based (not a model) but keyed off the product's own attributes so
// the output reads specific rather than generic. Free — no external API.

export type Lang = "ar" | "en";

export interface DescribeInput {
  name: string;
  categoryName?: string;
  tags?: string[];
  price?: number | null;
}

/** Draft a short bilingual-aware marketing description from product attributes. */
export function draftDescription(input: DescribeInput, lang: Lang = "ar"): string {
  const name = (input.name || "").trim();
  const cat = (input.categoryName || "").trim();
  const highlights = (input.tags ?? [])
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (!name) {
    return lang === "ar"
      ? "أدخل اسم المنتج أولاً لتوليد وصف."
      : "Enter a product name first to generate a description.";
  }

  if (lang === "ar") {
    return [
      `${name} — قطعة مختارة بعناية${cat ? ` من ${cat}` : ""}.`,
      highlights.length
        ? `تتميّز بـ${highlights.join("، ")}.`
        : "تجمع بين الحرفية والتفاصيل الأنيقة.",
      "مصنوعة لتدوم، ومثالية لمن يقدّر الجودة والفخامة.",
      "شحن لكل محافظات مصر مع الدفع عند الاستلام.",
    ].join(" ");
  }

  return [
    `${name} is a carefully curated piece${
      cat ? ` from our ${cat} selection` : ""
    }.`,
    highlights.length
      ? `Notable for ${highlights.join(", ")}.`
      : "It blends craftsmanship with refined detail.",
    "Built to last and made for those who value quality and luxury.",
    "Shipped nationwide across Egypt with cash on delivery.",
  ].join(" ");
}
