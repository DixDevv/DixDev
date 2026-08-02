// Color conversion helpers for theme injection. The admin picks colors as hex
// (#RRGGBB); Tailwind's semantic colors are HSL triplets ("H S% L%") consumed
// as `hsl(var(--x) / <alpha>)`. We convert so an admin-chosen accent flows into
// the existing design tokens with no rebuild.

/** "#C8A54B" -> "43 51% 54%" (space-separated HSL, no hsl() wrapper). */
export function hexToHslTriplet(hex: string): string | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const int = parseInt(m[1], 16);
  const r = ((int >> 16) & 255) / 255;
  const g = ((int >> 8) & 255) / 255;
  const b = (int & 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const dd = max - min;
    s = l > 0.5 ? dd / (2 - max - min) : dd / (max + min);
    switch (max) {
      case r:
        h = (g - b) / dd + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / dd + 2;
        break;
      default:
        h = (r - g) / dd + 4;
    }
    h /= 6;
  }

  const H = Math.round(h * 360);
  const S = Math.round(s * 100);
  const L = Math.round(l * 100);
  return `${H} ${S}% ${L}%`;
}

/**
 * Build the `<style>` body that overrides the design tokens from admin theme
 * settings. Only overrides what parses cleanly, so a bad value can't blank the
 * palette. Applies accent to both light and dark (.dark) so the brand color is
 * consistent, and drives the focus ring from the same value.
 */
export function themeStyle(opts: {
  accentColor: string;
  primaryColor: string;
  radius: string;
}): string {
  const parts: string[] = [];
  const accent = hexToHslTriplet(opts.accentColor);
  const primary = hexToHslTriplet(opts.primaryColor);

  const root: string[] = [];
  const dark: string[] = [];
  if (accent) {
    root.push(`--accent:${accent}`, `--ring:${accent}`);
    dark.push(`--accent:${accent}`, `--ring:${accent}`);
  }
  if (primary) {
    root.push(`--primary:${primary}`);
  }
  if (opts.radius) root.push(`--radius:${opts.radius}`);

  if (root.length) parts.push(`:root{${root.join(";")}}`);
  if (dark.length) parts.push(`.dark{${dark.join(";")}}`);
  return parts.join("");
}
