import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function CategoryCard({
  name,
  slug,
  image,
  count,
}: {
  name: string;
  slug: string;
  image: string | null;
  count: number;
}) {
  return (
    <Link
      href={`/products?category=${slug}`}
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl border border-border bg-muted shadow-luxe transition-all duration-300 hover:-translate-y-1 hover:shadow-luxe-lg"
    >
      {image ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-muted to-card" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
      <div className="relative p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl text-white">{name}</h3>
          <ArrowUpRight className="h-5 w-5 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="mt-1 text-sm text-white/70">
          {count} {count === 1 ? "piece" : "pieces"}
        </p>
      </div>
    </Link>
  );
}
