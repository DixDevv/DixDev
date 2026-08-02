// Local, dependency-free text processing for the AI features.
// No external API, no model download — everything runs in-process.
//
// The pipeline is deliberately simple and fast: lowercase, strip accents,
// split on non-alphanumerics (Latin + Arabic), drop stopwords, and apply a
// light stemmer. It is good enough to power semantic search and content-based
// recommendations over a product catalogue of a few thousand rows.

// A compact bilingual stopword set (English + common Arabic function words).
const STOPWORDS = new Set<string>([
  // English
  "a", "an", "and", "the", "of", "for", "to", "in", "on", "at", "by", "with",
  "is", "are", "be", "this", "that", "these", "those", "it", "its", "as", "or",
  "from", "your", "you", "our", "we", "us", "all", "new", "more", "most",
  "very", "so", "up", "out", "over", "into", "than", "then", "just", "can",
  // Arabic
  "من", "في", "على", "الى", "إلى", "عن", "مع", "هذا", "هذه", "ذلك", "التي",
  "الذي", "و", "او", "أو", "ثم", "كل", "قد", "ان", "أن", "إن", "ما", "لا",
  "هو", "هي", "هم", "به", "بها", "لها", "له",
]);

/** Remove Latin diacritics so "café" and "cafe" tokenize the same. */
function stripAccents(input: string): string {
  return input.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Strip Arabic tashkeel (harakat) and tatweel so forms collapse together. */
function stripArabicMarks(input: string): string {
  return input
    .replace(/[ً-ْٰ]/g, "") // harakat + superscript alef
    .replace(/ـ/g, "") // tatweel
    .replace(/[إأآا]/g, "ا") // normalize alef forms
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

/**
 * Very light English stemmer — trims common inflectional suffixes so
 * "watches", "watched" and "watch" collapse to one term. Not linguistically
 * perfect, but stable and cheap, which is what matters for ranking.
 */
function stem(token: string): string {
  if (token.length <= 3) return token;
  // Only stem ASCII words; leave Arabic and mixed tokens intact.
  if (!/^[a-z0-9]+$/.test(token)) return token;
  let t = token;
  if (t.endsWith("ies") && t.length > 4) return t.slice(0, -3) + "y";
  if (t.endsWith("sses")) return t.slice(0, -2);
  if (t.endsWith("es") && t.length > 4) t = t.slice(0, -2);
  else if (t.endsWith("s") && !t.endsWith("ss")) t = t.slice(0, -1);
  if (t.endsWith("ing") && t.length > 5) t = t.slice(0, -3);
  else if (t.endsWith("ed") && t.length > 4) t = t.slice(0, -2);
  return t;
}

/**
 * Tokenize free text into normalized terms. Returns an array (with repeats)
 * so callers can build term-frequency counts.
 */
export function tokenize(input: string): string[] {
  if (!input) return [];
  const cleaned = stripArabicMarks(stripAccents(input.toLowerCase()));
  // Keep Latin letters/digits and the Arabic block; split on everything else.
  const raw = cleaned.split(/[^a-z0-9؀-ۿ]+/);
  const out: string[] = [];
  for (const word of raw) {
    if (!word || word.length < 2) continue;
    if (STOPWORDS.has(word)) continue;
    const term = stem(word);
    if (term && !STOPWORDS.has(term)) out.push(term);
  }
  return out;
}

/** Term-frequency map for a single document. */
export function termFrequencies(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return tf;
}
