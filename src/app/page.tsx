import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  or,
  type SQL,
} from "drizzle-orm";
import {
  ArrowDown,
  ArrowRight,
  Star,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Asterisk,
  Ruler,
  Flame,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import { db } from "@/db";
import { products } from "@/db/schema";
import ProductCard from "@/components/ProductCard";
import CatalogControls from "@/components/CatalogControls";

export const metadata: Metadata = {
  title: "SLACK — Baggy Clothing Co. | BAGGY ON PURPOSE.",
};

export const dynamic = "force-dynamic";

const CATEGORIES = ["All", "Fleece", "Denim", "Bottoms", "Tops", "Outerwear"] as const;

const REVIEWS = [
  {
    quote:
      "The Slump Hoodie swallowed me whole and I have never been happier. 22oz is not a marketing number, it is a comforter with sleeves.",
    name: "Marcus T.",
    item: "Slump Heavyweight Hoodie — Size L",
    rating: 5,
  },
  {
    quote:
      "Finally. A pair of jeans with a 22-inch leg opening that doesn't balloon into a parachute at the ankle. Stacks perfectly over sneakers.",
    name: "Deja R.",
    item: "Static Wide Denim — 32 waist",
    rating: 5,
  },
  {
    quote:
      "Ordered the cargos and the flannel together. Both arrived in 2 days, both fit insanely. The 30-day guarantee made the gamble feel free.",
    name: "Leo K.",
    item: "Drift Cargo Pant + Halfpipe Flannel",
    rating: 5,
  },
];

const TICKER = [
  "BAGGY ON PURPOSE",
  "22OZ FLEECE",
  "22IN LEG OPENING",
  "ZERO TAPER",
  "GARMENT DYED",
  "EST. 2019",
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const { category = "All", q = "", sort = "featured" } = await searchParams;
  const activeCategory = CATEGORIES.includes(category as (typeof CATEGORIES)[number])
    ? category
    : "All";
  const query = q.trim().slice(0, 80);

  const conditions: SQL[] = [];
  if (activeCategory !== "All") conditions.push(eq(products.category, activeCategory));
  if (query) {
    const like = `%${query}%`;
    const textMatch = or(
      ilike(products.name, like),
      ilike(products.tagline, like),
      ilike(products.color, like),
      ilike(products.description, like),
    );
    if (textMatch) conditions.push(textMatch);
  }

  const orderBy =
    sort === "price-asc"
      ? asc(products.priceCents)
      : sort === "price-desc"
        ? desc(products.priceCents)
        : sort === "rating"
          ? desc(products.rating)
          : sort === "reviews"
            ? desc(products.reviewCount)
            : desc(products.featured);

  const rows = await db
    .select()
    .from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(orderBy, asc(products.id));

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section className="relative overflow-hidden">
        {/* ember glow backdrop */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #e4572e 0%, transparent 70%)" }}
        />
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-12">
          {/* type block */}
          <div className="relative z-10 lg:col-span-7">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-smoke">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-ember" />
              New drop every Friday — 8PM EST
            </p>

            <h1 className="mt-4 font-display uppercase leading-[0.88] tracking-tight">
              <span className="block text-[clamp(4.6rem,16vw,10.5rem)] text-ember">
                Baggy
              </span>
              <span className="block text-[clamp(4.6rem,16vw,10.5rem)] text-ink">
                On<br />Purpose
                <span className="text-ember">.</span>
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-relaxed text-ink/80 sm:text-lg">
              22oz fleece hoodies, 22-inch leg-opening denim and zero taper — every
              pattern drafted three sizes wide, then washed until it forgets it was
              ever new.
            </p>

            {/* rating */}
            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center gap-0.5" aria-label="4.8 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={17} className="fill-ember text-ember" />
                ))}
              </div>
              <p className="text-xs font-semibold text-ink/80">
                <span className="font-extrabold">4.8</span> · 8,900+ verified reviews
              </p>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="#drop"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-ink px-7 text-[13px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ember"
              >
                Shop the drop
                <ArrowDown size={17} className="transition-transform duration-300 group-hover:translate-y-1" />
              </Link>
              <Link
                href="/products/slump-heavyweight-hoodie"
                className="inline-flex h-14 items-center gap-3 rounded-full border-2 border-ink px-7 text-[13px] font-bold uppercase tracking-[0.2em] text-ink transition hover:border-ember hover:text-ember"
              >
                The 22oz hoodie
                <ArrowRight size={17} />
              </Link>
            </div>

            {/* trust row */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-smoke">
              <span className="flex items-center gap-1.5"><Truck size={14} className="text-ember" /> Free ship $150+</span>
              <span className="flex items-center gap-1.5"><RefreshCcw size={14} className="text-ember" /> 30-day fit gamble</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-ember" /> Secure checkout</span>
            </div>
          </div>

          {/* campaign visual */}
          <div className="relative mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none">
            <div className="relative overflow-hidden rounded-t-full rounded-b-[2rem] border-4 border-ink shadow-[0_40px_80px_-30px_rgba(23,19,16,0.55)]">
              <Image
                src="/images/hero.jpg"
                alt="Two SLACK models in a concrete parking structure wearing the Slump Heavyweight Hoodie and Static Wide Denim"
                width={1016}
                height={1364}
                priority
                sizes="(max-width: 1024px) 90vw, 42vw"
                className="aspect-[3/4] h-auto w-full object-cover object-top"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
              />
              <p className="absolute bottom-4 left-5 font-display text-lg uppercase leading-tight text-bone/95">
                Vol.7 — Parking Garage<br />Los Angeles
              </p>
            </div>

            {/* rotating badge */}
            <div className="absolute -left-2 -top-4 sm:-left-6 sm:top-6">
              <div className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
                <svg viewBox="0 0 100 100" className="animate-spin-slow absolute inset-0 h-full w-full">
                  <defs>
                    <path
                      id="badge-circle"
                      d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                    />
                  </defs>
                  <circle cx="50" cy="50" r="49" className="fill-ink" />
                  <text className="fill-bone text-[7.2px] font-bold uppercase" style={{ letterSpacing: "1.5px" }}>
                    <textPath href="#badge-circle" textLength="236" lengthAdjust="spacingAndGlyphs">
                      Baggy Clothing Co. · Est. 2019 · Cut Wide On Purpose ·
                    </textPath>
                  </text>
                </svg>
                <Asterisk className="relative text-ember" size={34} strokeWidth={2.5} />
              </div>
            </div>

            {/* floating product chip */}
            <Link
              href="/products/slump-heavyweight-hoodie"
              className="group absolute -bottom-4 right-2 flex items-center gap-3 rounded-2xl border border-ink/10 bg-bone/95 py-2 pl-2 pr-4 shadow-xl backdrop-blur transition hover:-translate-y-1 hover:shadow-2xl sm:right-6 animate-float-y"
            >
              <span className="relative h-14 w-12 overflow-hidden rounded-xl bg-bone-2">
                <Image
                  src="/images/products/slump-hoodie.jpg"
                  alt="Slump Heavyweight Hoodie in washed black"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <span className="leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-smoke">
                  The 22oz
                </span>
                <span className="block text-xs font-extrabold text-ink">Slump Hoodie — $98</span>
                <span className="block text-[10px] font-semibold text-ember-deep">Bestseller · ★ 4.9</span>
              </span>
              <ArrowRight size={15} className="text-smoke transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* stat bar */}
        <div className="border-y border-ink/15 bg-bone">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-ink/10 sm:grid-cols-4">
            {[
              ["62K+", "Orders shipped"],
              ["8,900+", "5-star reviews"],
              ["4.8/5", "Average rating"],
              ["0in", "Taper, ever"],
            ].map(([big, small]) => (
              <div key={small} className="px-4 py-4 text-center sm:py-5">
                <p className="font-display text-2xl text-ink sm:text-3xl">{big}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-smoke">{small}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ EMBER TICKER ══════════ */}
      <div className="overflow-hidden py-3" aria-hidden>
        <div className="-ml-[5%] w-[110%] -rotate-[1.1deg] border-y-2 border-ink bg-ember py-2.5 text-ink">
          <div className="animate-marquee flex w-max items-center whitespace-nowrap">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {TICKER.concat(TICKER).map((item, i) => (
                  <span
                    key={`${copy}-${i}`}
                    className="mx-5 flex items-center gap-5 font-display text-xl uppercase tracking-wide"
                  >
                    {item}
                    <Asterisk size={20} strokeWidth={3} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════ THE DROP — catalog ══════════ */}
      <section id="drop" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-20 pt-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              01 — Catalog
            </p>
            <h2 className="mt-1 font-display text-7xl uppercase leading-[0.9] text-ink sm:text-8xl">
              The <span className="text-outline-ink">Drop</span>
            </h2>
          </div>
          <p className="max-w-[26ch] text-right text-[11px] font-semibold uppercase leading-relaxed tracking-[0.18em] text-smoke">
            Vol.7 — garment dyed, stone washed, never shaped
          </p>
        </div>

        {/* category chips */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            const params = new URLSearchParams();
            if (cat !== "All") params.set("category", cat);
            if (query) params.set("q", query);
            if (sort !== "featured") params.set("sort", sort);
            const href = `/?${params.toString()}#drop`;
            return (
              <Link
                key={cat}
                href={href}
                aria-current={active ? "true" : undefined}
                className={`flex h-10 shrink-0 items-center rounded-full border px-5 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                  active
                    ? "border-ink bg-ink text-bone"
                    : "border-ink/20 bg-transparent text-ink hover:border-ink"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>

        <div className="stitch my-6" />

        <CatalogControls count={rows.length} />

        {/* grid */}
        {rows.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 md:grid-cols-3 lg:grid-cols-4">
            {rows.map((p) => (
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
        ) : (
          <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-ink/20 py-16 text-center">
            <p className="font-display text-4xl uppercase text-ink">Nothing that baggy…</p>
            <p className="max-w-xs text-sm text-smoke">
              No matches for “{query}”. Try a broader term — or clear the filters.
            </p>
            <Link
              href="/#drop"
              className="mt-1 inline-flex h-12 items-center rounded-full bg-ink px-6 text-[12px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ember"
            >
              Clear filters
            </Link>
          </div>
        )}
      </section>

      {/* ══════════ MANIFESTO ══════════ */}
      <section id="manifesto" className="scroll-mt-20 bg-ink text-bone">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              02 — The Slack Manifesto
            </p>
            <h3 className="mt-4 font-display uppercase leading-[0.95]">
              <span className="block text-5xl text-bone sm:text-6xl">Tight is a</span>
              <span className="block text-5xl text-bone sm:text-6xl">choice.</span>
              <span className="text-outline mt-2 block text-5xl sm:text-6xl">Loose is a</span>
              <span className="text-outline block text-5xl sm:text-6xl">lifestyle.</span>
            </h3>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-bone/70">
              Since 2019 we’ve drafted every pattern against one question: how much
              more room could this body have? The answer is always more. SLACK is for
              people who sit like royalty and walk like they own the sidewalk.
            </p>
            <Link
              href="#drop"
              className="group mt-8 inline-flex h-13 items-center gap-3 rounded-full border border-bone/25 px-7 py-4 text-[12px] font-bold uppercase tracking-[0.2em] text-bone transition hover:border-ember hover:text-ember"
            >
              Shop the essentials
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <ol className="lg:col-span-7">
            {[
              {
                n: "01",
                icon: Ruler,
                title: "Cut wide on purpose",
                copy: "Every SLACK pattern starts from a standard block raised three sizes. Shoulders drop 3 inches, sleeves balloon, thighs breathe. This is architecture, not a mistake.",
              },
              {
                n: "02",
                icon: Flame,
                title: "Heavyweight or nothing",
                copy: "280–480 GSM, garment-dyed, enzyme-washed and pre-shrunk. If a fabric flinches at the word 'slouch', it doesn't make it into the drop.",
              },
              {
                n: "03",
                icon: RefreshCcw,
                title: "The 30-day fit gamble",
                copy: "Baggy is a leap of faith. Wear your order for 30 days — commute, couch, cookout. If it doesn't slap, send it back free. No forms, no guilt trip.",
              },
            ].map(({ n, icon: Icon, title, copy }, i) => (
              <li
                key={n}
                className={`flex gap-6 py-7 sm:gap-8 ${i > 0 ? "border-t border-bone/10" : ""}`}
              >
                <span className="font-display text-lg text-ember">{n}</span>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-bone/15 bg-ink-2 text-ember">
                  <Icon size={24} strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-display text-2xl uppercase tracking-wide text-bone">
                    {title}
                  </span>
                  <span className="mt-1.5 block max-w-md text-sm leading-relaxed text-bone/65">
                    {copy}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ══════════ REVIEWS ══════════ */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              03 — The Word
            </p>
            <h2 className="mt-1 font-display text-5xl uppercase leading-[0.92] text-ink sm:text-6xl">
              Don&apos;t take<br />our <span className="text-outline-ink">word</span>
            </h2>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white/60 px-6 py-4">
            <p className="font-display text-6xl leading-none text-ink">4.8</p>
            <div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} className="fill-ember text-ember" />
                ))}
              </div>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-smoke">
                8,900+ verified<br />reviews
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="flex flex-col rounded-3xl border border-ink/10 bg-white/60 p-6"
            >
              <div className="flex gap-0.5" aria-label={`${review.rating} stars`}>
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} size={15} className="fill-ember text-ember" />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink/85">
                “{review.quote}”
              </blockquote>
              <figcaption className="mt-4 border-t border-ink/10 pt-4">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  {review.name}
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                    <BadgeCheck size={13} /> Verified
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-smoke">{review.item}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ══════════ FIT GAMBLE BANNER ══════════ */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ember px-6 py-14 text-ink sm:px-12 lg:py-16">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 select-none font-display text-[16rem] leading-none text-ink/10 md:block"
          >
            30
          </span>
          <div className="relative flex flex-col items-start gap-6 lg:max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-ink/70">
              <Sparkles size={14} /> The Slack Guarantee
            </p>
            <h2 className="font-display text-5xl uppercase leading-[0.95] sm:text-7xl">
              30 days.<br />Zero risk.<br />All baggy.
            </h2>
            <p className="max-w-md text-[15px] font-medium leading-relaxed text-ink/80">
              Wear your order for a full month — commute, couch, cookout. If it
              doesn&apos;t slap, we refund you, no forms, no guilt trip, no questions
              about your life choices.
            </p>
            <Link
              href="/products/slump-heavyweight-hoodie"
              className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[13px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ink-2"
            >
              Claim your baggy
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
