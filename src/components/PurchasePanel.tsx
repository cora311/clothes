"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Heart, Check, AlertCircle, Share2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export default function PurchasePanel({
  slug,
  name,
  color,
  image,
  priceCents,
  sizes,
  stock,
}: {
  slug: string;
  name: string;
  color: string;
  image: string;
  priceCents: number;
  sizes: string[];
  stock: number;
}) {
  const { addItem } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [shared, setShared] = useState(false);

  const stockTone =
    stock > 100 ? "text-moss" : stock > 20 ? "text-ember-deep" : "text-ember-deep";
  const stockLabel =
    stock > 100
      ? `In stock — ${stock} ready to ship`
      : stock > 20
        ? `Low stock — only ${stock} left`
        : `Almost gone — ${stock} left`;

  function handleAdd() {
    if (!size) {
      setError("Pick a size first — your slouch deserves it.");
      return;
    }
    setError(null);
    addItem({ slug, name, color, size, priceCents, image }, qty);
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="mt-6">
      {/* stock + share row */}
      <div className="flex items-center justify-between gap-3">
        <p className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] ${stockTone}`}>
          <span className="h-2 w-2 animate-pulse-dot rounded-full bg-current" />
          {stockLabel}
        </p>
        <button
          onClick={handleShare}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-smoke transition hover:border-ink hover:text-ink"
          aria-label="Copy product link"
        >
          {shared ? <Check size={15} className="text-moss" /> : <Share2 size={15} />}
        </button>
      </div>

      {/* color */}
      <div className="mt-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-smoke">
          Color — <span className="text-ink">{color}</span>
        </p>
      </div>

      {/* size selector */}
      <fieldset className="mt-5">
        <div className="flex items-center justify-between">
          <legend className="text-[11px] font-bold uppercase tracking-[0.22em] text-smoke">
            Size
          </legend>
          <a href="#fit" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ember-deep underline-offset-2 hover:underline">
            Size guide
          </a>
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choose a size">
          {sizes.map((s) => {
            const active = size === s;
            return (
              <button
                key={s}
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSize(s);
                  setError(null);
                }}
                className={`h-12 min-w-12 rounded-xl border-2 px-3 text-sm font-bold tabular-nums transition ${
                  active
                    ? "border-ink bg-ink text-bone"
                    : "border-ink/15 bg-white/50 text-ink hover:border-ink"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-ember-deep" role="alert">
            <AlertCircle size={13} /> {error}
          </p>
        )}
      </fieldset>

      {/* qty + CTA */}
      <div className="mt-6 flex flex-wrap items-stretch gap-3">
        <div className="flex h-14 items-center rounded-full border-2 border-ink/15 bg-white/50">
          <button
            className="flex h-full w-12 items-center justify-center rounded-l-full transition hover:bg-ink/5"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <span className="w-10 text-center font-display text-xl tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            className="flex h-full w-12 items-center justify-center rounded-r-full transition hover:bg-ink/5"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>

        <button
          onClick={handleAdd}
          className={`flex h-14 flex-1 items-center justify-center gap-3 rounded-full text-[13px] font-bold uppercase tracking-[0.22em] text-white transition ${
            error ? "bg-ember-deep" : "bg-ember hover:bg-ember-deep"
          }`}
        >
          <ShoppingBag size={18} />
          Add to Bag
        </button>

        <button
          onClick={() => setWishlisted((v) => !v)}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 transition ${
            wishlisted
              ? "border-ember bg-ember/10 text-ember"
              : "border-ink/15 text-ink hover:border-ember hover:text-ember"
          }`}
        >
          <Heart size={20} className={wishlisted ? "fill-ember" : ""} />
        </button>
      </div>
    </div>
  );
}
