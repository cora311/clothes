import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import {
  Check,
  Truck,
  Mail,
  MapPin,
  ArrowRight,
  Package,
  BadgePercent,
} from "lucide-react";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { formatPrice, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber).trim().toUpperCase();
  const [order] = await db.select().from(orders).where(eq(orders.orderNumber, decoded));
  if (!order) notFound();

  const eta = new Date(order.createdAt);
  eta.setDate(eta.getDate() + 4);
  const firstName = order.name.split(" ")[0] ?? order.name;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
      {/* celebration header */}
      <div className="flex flex-col items-center text-center">
        <span className="animate-pop-in flex h-24 w-24 items-center justify-center rounded-full bg-moss text-bone shadow-[0_0_0_8px_rgba(74,93,58,0.15)]">
          <Check size={44} strokeWidth={3} />
        </span>
        <p className="animate-rise-in mt-6 text-[11px] font-bold uppercase tracking-[0.3em] text-ember" style={{ animationDelay: "0.15s" }}>
          Order confirmed
        </p>
        <h1 className="animate-rise-in mt-2 font-display text-5xl uppercase leading-[0.92] text-ink sm:text-7xl" style={{ animationDelay: "0.25s" }}>
          Welcome to<br />the <span className="text-ember">loose side,</span><br />{firstName}.
        </h1>
        <p className="animate-rise-in mt-4 max-w-md text-[15px] leading-relaxed text-smoke" style={{ animationDelay: "0.35s" }}>
          Receipt sent to <span className="font-semibold text-ink">{order.email}</span>. Your
          baggy is being wrapped in tissue and static electricity as we speak.
        </p>
        <div className="animate-rise-in mt-5 inline-flex items-center gap-3 rounded-full border border-ink/15 bg-white/60 px-6 py-2.5" style={{ animationDelay: "0.45s" }}>
          <Package size={16} className="text-ember" />
          <span className="font-mono text-sm font-bold tracking-[0.2em] text-ink">{order.orderNumber}</span>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-5">
        {/* items */}
        <div className="rounded-3xl border border-ink/10 bg-white/60 p-6 md:col-span-3">
          <h2 className="font-display text-2xl uppercase text-ink">What&apos;s coming</h2>
          <ul className="mt-4 divide-y divide-ink/10">
            {order.items.map((item) => (
              <li key={`${item.slug}-${item.size}`} className="flex items-center gap-4 py-4">
                <span className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-bone-2">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold uppercase leading-snug tracking-wide text-ink">
                    {item.name}
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke">
                    Size {item.size} · Qty {item.quantity}
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-smoke">
                    {formatPrice(item.priceCents)} each
                  </span>
                </span>
                <span className="text-sm font-extrabold tabular-nums text-ink">
                  {formatPrice(item.priceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1.5 border-t border-ink/10 pt-4 text-sm text-ink/80">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(order.subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{order.shippingCents === 0 ? "FREE" : formatPrice(order.shippingCents)}</dd></div>
            <div className="flex items-end justify-between border-t border-ink/10 pt-2">
              <dt className="text-[11px] font-bold uppercase tracking-[0.22em] text-smoke">Total paid</dt>
              <dd className="font-display text-3xl tabular-nums text-ink">{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>
        </div>

        {/* delivery + address */}
        <div className="flex flex-col gap-6 md:col-span-2">
          <div className="rounded-3xl border border-ink/10 bg-ink p-6 text-bone">
            <h2 className="flex items-center gap-2 font-display text-xl uppercase text-bone">
              <Truck size={18} className="text-ember" /> Arriving
            </h2>
            <p className="mt-2 font-display text-3xl uppercase leading-tight text-ember">{formatDate(eta)}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-bone/50">
              Estimated — 48h dispatch from LA + transit
            </p>
            <div className="mt-4 border-t border-bone/15 pt-4">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-bone/50">
                <MapPin size={12} /> Shipping to
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-bone/90">
                {order.name}<br />
                {order.address}<br />
                {order.city}, {order.region} {order.zip}<br />
                {order.country}
              </p>
              {order.notes && (
                <p className="mt-2 rounded-xl border border-bone/10 bg-ink-2 px-3 py-2 text-xs italic text-bone/60">
                  “{order.notes}”
                </p>
              )}
            </div>
          </div>

          <div className="flex-1 rounded-3xl border border-ember/30 bg-ember/10 p-6">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ember-deep">
              <BadgePercent size={14} /> 10% off your next fit
            </p>
            <p className="mt-2 font-display text-2xl uppercase leading-tight text-ink">Code: LOOSE10</p>
            <p className="mt-1 text-xs text-ink/70">For members of the loose side. Valid 30 days, once per human.</p>
          </div>

          <a
            href="mailto:support@slack.co"
            className="flex items-center justify-center gap-2 rounded-full border border-ink/15 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-smoke transition hover:border-ink hover:text-ink"
          >
            <Mail size={14} /> support@slack.co
          </a>
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <Link
          href="/#drop"
          className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-9 text-[13px] font-bold uppercase tracking-[0.22em] text-bone transition hover:bg-ember"
        >
          Back to the drop <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
