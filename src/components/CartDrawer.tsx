"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT } from "@/lib/format";
import { X, Trash2, Minus, Plus, ArrowRight, Truck, ShoppingBag } from "lucide-react";

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    subtotalCents,
    count,
    setQty,
    removeItem,
  } = useCart();

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalCents);
  const progress = Math.min(100, (subtotalCents / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <>
      {/* backdrop */}
      <div
        aria-hidden={!isOpen}
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-ink/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className={`fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-bone shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} strokeWidth={1.75} />
            <h2 className="font-display text-2xl uppercase tracking-wide text-ink">
              Your Bag
            </h2>
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold text-bone">
              {count}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-ink/5"
            aria-label="Close bag"
          >
            <X size={22} />
          </button>
        </div>

        {/* free shipping progress */}
        <div className="border-b border-ink/10 px-6 py-3">
          <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-smoke">
            <span className="flex items-center gap-1.5">
              <Truck size={14} />
              {remainingForFreeShipping > 0
                ? `${formatPrice(remainingForFreeShipping)} away from free shipping`
                : "Free shipping unlocked"}
            </span>
            {remainingForFreeShipping === 0 && (
              <span className="text-moss">Nice!</span>
            )}
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-ember transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* lines */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-bone-2">
              <ShoppingBag size={30} strokeWidth={1.25} className="text-smoke" />
            </div>
            <p className="font-display text-3xl uppercase text-ink">Empty bag, who hurt you?</p>
            <p className="max-w-[26ch] text-sm text-smoke">
              Baggy clothes don&apos;t fit themselves. Explore the drop and find your fit.
            </p>
            <Link
              href="/#drop"
              onClick={closeCart}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.18em] text-bone transition hover:bg-ember"
            >
              Shop the drop <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="slim-scroll flex-1 overflow-y-auto px-4 py-4">
              <ul className="flex flex-col gap-3">
                {items.map((line) => (
                  <li
                    key={`${line.slug}-${line.size}`}
                    className="flex gap-4 rounded-2xl border border-ink/10 bg-white/50 p-3"
                  >
                    <Link
                      href={`/products/${line.slug}`}
                      onClick={closeCart}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-bone-2"
                    >
                      <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${line.slug}`}
                            onClick={closeCart}
                            className="block truncate text-[13px] font-bold uppercase tracking-wide text-ink hover:text-ember"
                          >
                            {line.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-smoke">
                            {line.color} · Size {line.size}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(line.slug, line.size)}
                          className="rounded-full p-1.5 text-smoke transition hover:bg-ink/5 hover:text-ember-deep"
                          aria-label={`Remove ${line.name} size ${line.size}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-end justify-between pt-2">
                        <div className="flex items-center rounded-full border border-ink/15">
                          <button
                            className="flex h-8 w-8 items-center justify-center rounded-l-full transition hover:bg-ink/5"
                            onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-8 text-center text-sm font-bold tabular-nums">
                            {line.qty}
                          </span>
                          <button
                            className="flex h-8 w-8 items-center justify-center rounded-r-full transition hover:bg-ink/5"
                            onClick={() => setQty(line.slug, line.size, line.qty + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-ink">
                          {formatPrice(line.priceCents * line.qty)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* footer */}
            <div className="border-t border-ink/10 bg-bone px-6 py-5">
              <div className="flex items-center justify-between text-sm text-smoke">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {subtotalCents >= FREE_SHIPPING_THRESHOLD
                    ? "Free shipping"
                    : `+ ${formatPrice(SHIPPING_FLAT)} shipping`}
                </span>
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-smoke">
                  Total
                </span>
                <span className="font-display text-3xl text-ink tabular-nums">
                  {formatPrice(subtotalCents)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ember py-4 text-[13px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-ember-deep"
              >
                Checkout <ArrowRight size={16} />
              </Link>
              <button
                onClick={closeCart}
                className="mt-2 w-full rounded-full py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-smoke transition hover:text-ink"
              >
                Keep browsing
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
