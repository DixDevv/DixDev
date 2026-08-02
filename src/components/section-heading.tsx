import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && (
          <span className="text-xs font-medium uppercase tracking-[0.25em] text-gold-600">
            {eyebrow}
          </span>
        )}
        <h2 className="mt-2 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-muted-foreground">{description}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="btn-focus group inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-foreground transition-colors hover:text-gold-600"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 flip-rtl" />
        </Link>
      )}
    </div>
  );
}
