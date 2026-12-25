import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, asc, desc, eq, ne } from "drizzle-orm";
import {
  Star,
  ChevronRight,
  Truck,
  ShieldCheck,
  RefreshCcw,
  BadgePercent,
  ChevronDown,
} from "lucide-react";
import { db } from "@/db";
import { products } from "@/db/schema";
import { formatPrice } from "@/lib/format";
import PurchasePanel from "@/components/PurchasePanel";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [product] = await db.select().from(products).where(eq(products.slug, slug));
  if (!product) return { title: "Not found" };
  return {
    title: `${product.name} — ${formatPrice(product.priceCents)}`,
    description: product.description,
    openGraph: {
      title: `${product.name} — SLACK Baggy Co.`,
      description: product.tagline,
      images: [product.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product] = await db.select().from(products).where(eq(products.slug, slug));
  if (!product) notFound();

  const related = await db
    .select()
    .from(products)
    .where(and(eq(products.category, product.category), ne(products.slug, product.slug)))
    .orderBy(desc(products.featured), asc(products.id))
    .limit(4);

  const compareAt = product.compareAtCents;
  const onSale = compareAt !== null && compareAt > product.priceCents;
  const installment = Math.round(product.priceCents / 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:pt-10">
      {/* breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-smoke" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">SLACK</Link>
        <ChevronRight size={12} />
        <Link href={`/?category=${product.category}#drop`} className="transition hover:text-ink">{product.category}</Link>
        <ChevronRight size={12} />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* ── gallery ── */}
        <div className="lg:col-span-6 xl:col-span-7">
          <div className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-bone-2">
            <Image
              src={product.image}
              alt={`${product.name} in ${product.color}`}
              width={1152}
              height={1344}
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="aspect-[6/7] h-auto w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
              {product.badge && (
                <span className={`rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-bone ${product.badge === "New" ? "bg-ember" : "bg-ink"}`}>
                  {product.badge}
                </span>
              )}
              {onSale && (
                <span className="rounded-full bg-bone px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ember-deep shadow">
                  Save {formatPrice(compareAt - product.priceCents)}
                </span>
              )}
            </div>
          </div>

          {/* fit promise strip under gallery */}
          <div className="mt-4 hidden items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white/50 px-5 py-3 lg:flex">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-smoke">
              <RefreshCcw size={14} className="text-ember" /> 30-day fit gamble
            </p>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-smoke">
              <Truck size={14} className="text-ember" /> 2-day dispatch
            </p>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-smoke">
              <ShieldCheck size={14} className="text-ember" /> Secure checkout
            </p>
          </div>
        </div>

        {/* ── details ── */}
        <div className="lg:col-span-6 xl:col-span-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-ember">
            {product.category} — Vol.7
          </p>
          <h1 className="mt-1.5 font-display text-5xl uppercase leading-[0.92] text-ink sm:text-6xl">
            {product.name}
          </h1>
          <p className="mt-2 text-sm font-medium text-smoke">{product.tagline}</p>

          {/* rating */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-0.5" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className={
                    i < Math.round(product.rating)
                      ? "fill-ember text-ember"
                      : "fill-bone-3 text-bone-3"
                  }
                />
              ))}
            </div>
            <p className="text-xs font-semibold text-smoke">
              <span className="font-extrabold text-ink">{product.rating.toFixed(1)}</span> ·{" "}
              {product.reviewCount.toLocaleString()} reviews
            </p>
          </div>

          {/* price */}
          <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
            <p className="font-display text-5xl leading-none text-ink tabular-nums">
              {formatPrice(product.priceCents)}
            </p>
            {onSale && (
              <p className="pb-1 text-xl font-semibold text-smoke/60 line-through tabular-nums">
                {formatPrice(compareAt)}
              </p>
            )}
            {onSale && (
              <span className="mb-1.5 flex items-center gap-1 rounded-full bg-ember/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ember-deep">
                <BadgePercent size={12} />
                {Math.round((1 - product.priceCents / compareAt) * 100)}% off
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-smoke">
            or 4 interest-free payments of{" "}
            <span className="font-bold text-ink">{formatPrice(installment)}</span> with Klarna
          </p>

          <div className="stitch my-6" />

          <p className="text-[15px] leading-relaxed text-ink/85">{product.description}</p>

          <PurchasePanel
            slug={product.slug}
            name={product.name}
            color={product.color}
            image={product.image}
            priceCents={product.priceCents}
            sizes={product.sizes}
            stock={product.stock}
          />

          {/* accordions */}
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {[
              {
                id: "fit",
                title: "Fit & sizing",
                body: product.fit,
              },
              {
                id: "fabric",
                title: "Fabric & care",
                body: `${product.fabric}. Machine wash cold, inside out, gentle cycle. Tumble dry low or hang — never iron a slouch. Garment-dyed, so expect beautiful tonal variation piece to piece.`,
              },
              {
                id: "ship",
                title: "Shipping & returns",
                body: "Orders ship within 48h from LA. Free shipping over $150 (otherwise $8.95). 30-day fit gamble: wear it, if it doesn't slap, send it back free — refund or exchange, your call.",
              },
            ].map((item) => (
              <details
                key={item.id}
                id={item.id}
                className="group scroll-mt-32"
                open={item.id === "fit"}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-ink transition hover:text-ember [&::-webkit-details-marker]:hidden">
                  {item.title}
                  <ChevronDown size={16} className="shrink-0 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-ink/80">{item.body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* ── related ── */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl uppercase text-ink sm:text-5xl">
              Complete<br />the <span className="text-outline-ink">fit</span>
            </h2>
            <Link
              href={`/?category=${product.category}#drop`}
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-smoke transition hover:text-ember"
            >
              View all {product.category} →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={{
                  slug: p.slug,
                  name: p.name,
                  tagline: p.tagline,
                  priceCents: p.priceCents,
                  compareAtCents: p.compareAtCents,
                  category: p.category,
                  color: p.color,
                  image: p.image,
                  badge: p.badge,
                  rating: p.rating,
                  reviewCount: p.reviewCount,
                  sizes: p.sizes,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
