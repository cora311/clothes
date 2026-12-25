"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCcw,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FLAT,
  shippingFor,
} from "@/lib/format";

export default function CartPage() {
  const { items, subtotalCents, setQty, removeItem, count } = useCart();
  const shipping = shippingFor(subtotalCents);
  const total = subtotalCents + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalCents);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-bone-2">
          <ShoppingBag size={36} strokeWidth={1.25} className="text-smoke" />
        </div>
        <h1 className="font-display text-6xl uppercase leading-[0.95] text-ink">
          Your bag is<br />
          <span className="text-ember">sadly empty.</span>
        </h1>
        <p className="max-w-sm text-[15px] text-smoke">
          Tragic. Let&apos;s fix that — 22oz hoodies and 22-inch leg openings are
          waiting.
        </p>
        <Link
          href="/#drop"
          className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[13px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ember"
        >
          Shop the drop <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
        {count} {count === 1 ? "item" : "items"} — Bagged &amp; ready
      </p>
      <h1 className="mt-1 font-display text-6xl uppercase leading-[0.9] text-ink sm:text-7xl">
        Your <span className="text-outline-ink">Bag</span>
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* lines */}
        <div className="lg:col-span-7">
          {remaining > 0 && (
            <p className="mb-4 rounded-2xl border border-ember/40 bg-ember/10 px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-ember-deep">
              Add {formatPrice(remaining)} more for free shipping
            </p>
          )}
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {items.map((line) => (
              <li key={`${line.slug}-${line.size}`} className="flex gap-5 py-5">
                <Link
                  href={`/products/${line.slug}`}
                  className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl bg-bone-2 sm:w-36"
                >
                  <Image
                    src={line.image}
                    alt={line.name}
                    fill
                    sizes="144px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${line.slug}`}
                        className="block font-display text-xl uppercase leading-tight text-ink transition hover:text-ember sm:text-2xl"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-smoke">
                        {line.color} · Size {line.size}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(line.slug, line.size)}
                      className="rounded-full p-2 text-smoke transition hover:bg-ink/5 hover:text-ember-deep"
                      aria-label={`Remove ${line.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="mt-auto flex items-end justify-between pt-4">
                    <div className="flex h-11 items-center rounded-full border border-ink/15 bg-white/60">
                      <button
                        className="flex h-full w-10 items-center justify-center rounded-l-full transition hover:bg-ink/5"
                        onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-9 text-center text-sm font-bold tabular-nums">{line.qty}</span>
                      <button
                        className="flex h-full w-10 items-center justify-center rounded-r-full transition hover:bg-ink/5"
                        onClick={() => setQty(line.slug, line.size, line.qty + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold tabular-nums text-ink">
                        {formatPrice(line.priceCents * line.qty)}
                      </p>
                      {line.qty > 1 && (
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-smoke">
                          {formatPrice(line.priceCents)} each
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/#drop"
            className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-smoke transition hover:text-ink"
          >
            ← Keep browsing the drop
          </Link>
        </div>

        {/* summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2rem] border border-ink/10 bg-ink p-6 text-bone sm:p-8">
            <h2 className="font-display text-3xl uppercase text-bone">Order Summary</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between text-bone/80">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(subtotalCents)}</dd>
              </div>
              <div className="flex items-center justify-between text-bone/80">
                <dt>Shipping</dt>
                <dd className="tabular-nums">
                  {shipping === 0 ? "FREE" : formatPrice(SHIPPING_FLAT)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-bone/80">
                <dt>Taxes</dt>
                <dd>Calculated at checkout</dd>
              </div>
            </dl>
            <div className="my-5 border-t border-bone/15" />
            <div className="flex items-end justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-bone/60">Total</span>
              <span className="font-display text-4xl tabular-nums text-bone">{formatPrice(total)}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ember text-[13px] font-bold uppercase tracking-[0.22em] text-white transition hover:bg-ember-deep"
            >
              Checkout securely <ArrowRight size={17} />
            </Link>
            <ul className="mt-5 space-y-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone/50">
              <li className="flex items-center gap-2"><ShieldCheck size={13} className="text-ember" /> 256-bit SSL encrypted</li>
              <li className="flex items-center gap-2"><Truck size={13} className="text-ember" /> Ships from LA in 48h</li>
              <li className="flex items-center gap-2"><RefreshCcw size={13} className="text-ember" /> 30-day fit gamble returns</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
