"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";

export type ProductCardData = {
  slug: string;
  name: string;
  tagline: string;
  priceCents: number;
  compareAtCents: number | null;
  category: string;
  color: string;
  image: string;
  badge: string | null;
  rating: number;
  reviewCount: number;
  sizes: string[];
};

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const defaultSize = product.sizes.includes("L")
    ? "L"
    : (product.sizes[Math.floor(product.sizes.length / 2)] ?? product.sizes[0]);
  function quickAdd() {
    setAdding(true);
    addItem(
      {
        slug: product.slug,
        name: product.name,
        color: product.color,
        size: defaultSize,
        priceCents: product.priceCents,
        image: product.image,
      },
      1,
    );
    setTimeout(() => setAdding(false), 700);
  }

  const onSale = product.compareAtCents && product.compareAtCents > product.priceCents;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative block overflow-hidden rounded-2xl bg-bone-2 focus-visible:outline-offset-4"
        aria-label={`${product.name} — ${formatPrice(product.priceCents)}`}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <Image
            src={product.image}
            alt={`${product.name} in ${product.color}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        </div>

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.badge && (
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-bone ${
                product.badge === "New" ? "bg-ember" : product.badge === "Low stock" ? "bg-ink" : "bg-ink"
              }`}
            >
              {product.badge}
            </span>
          )}
          {onSale && (
            <span className="rounded-full bg-bone px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ember-deep">
              Save {formatPrice((product.compareAtCents ?? 0) - product.priceCents)}
            </span>
          )}
        </div>

        {/* quick add */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            quickAdd();
          }}
          aria-label={`Quick add ${product.name} (size ${defaultSize}) to bag`}
          className="absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-bone/95 text-ink shadow-lg backdrop-blur transition-all duration-300 hover:scale-110 hover:bg-ember hover:text-white
            opacity-100 translate-y-0
            sm:translate-y-4 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          {adding ? <Loader2 size={18} className="animate-spin" /> : <Plus size={20} strokeWidth={2.5} />}
        </button>
      </Link>

      {/* meta */}
      <div className="flex flex-1 flex-col px-1 pt-3">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-smoke">
          <span>{product.category}</span>
          <span className="flex items-center gap-1 normal-case tracking-normal text-smoke">
            <Star size={11} className="fill-ember text-ember" />
            {product.rating.toFixed(1)}
            <span className="text-smoke/60">({product.reviewCount.toLocaleString()})</span>
          </span>
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 text-[13px] font-bold uppercase leading-snug tracking-wide text-ink transition hover:text-ember sm:text-sm"
        >
          {product.name}
        </Link>
        <p className="mt-0.5 truncate text-[11px] text-smoke">{product.color}</p>
        <p className="mt-1.5 flex items-baseline gap-2 text-sm font-extrabold tabular-nums text-ink">
          {formatPrice(product.priceCents)}
          {onSale && (
            <span className="text-xs font-semibold text-smoke/70 line-through">
              {formatPrice(product.compareAtCents!)}
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
