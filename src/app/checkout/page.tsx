"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  Lock,
  ShoppingBag,
  ChevronLeft,
  Loader2,
  CreditCard,
  ShieldCheck,
  Truck,
  AlertCircle,
  Check,
  Info,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice, shippingFor, SHIPPING_FLAT } from "@/lib/format";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "France",
  "Netherlands",
  "Spain",
  "Italy",
  "Japan",
  "Mexico",
];

const luhnCheck = (digits: string) => {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
};

const formatCardNumber = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
};

const formatExpiry = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const cardBrand = (digits: string) => {
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  if (/^6/.test(digits)) return "Discover";
  return null;
};

const INPUT =
  "h-12 w-full rounded-xl border border-ink/15 bg-white/70 px-4 text-sm text-ink placeholder:text-smoke/60 transition focus:border-ember focus:outline-none";
const LABEL =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-smoke";
const ERROR = "mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ember-deep";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, clearCart } = useCart();
  const shipping = shippingFor(subtotalCents);
  const total = subtotalCents + shipping;

  const [form, setForm] = useState({
    email: "",
    phone: "",
    name: "",
    address: "",
    city: "",
    region: "",
    zip: "",
    country: "United States",
    notes: "",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    let value = e.target.value;
    if (key === "cardNumber") value = formatCardNumber(value);
    if (key === "expiry") value = formatExpiry(value);
    if (key === "cvc") value = value.replace(/\D/g, "").slice(0, 4);
    if (key === "phone") value = value.replace(/[^\d+\-() ]/g, "").slice(0, 20);
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const cardDigits = form.cardNumber.replace(/\s/g, "");
  const brand = cardBrand(cardDigits);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
      next.email = "Enter a valid email — your receipt goes there.";
    if (form.name.trim().length < 2) next.name = "Full name is required.";
    if (form.address.trim().length < 4) next.address = "Enter a street address.";
    if (form.city.trim().length < 2) next.city = "City is required.";
    if (form.region.trim().length < 2) next.region = "State / region is required.";
    if (form.zip.trim().length < 3) next.zip = "ZIP / postal code is required.";
    if (form.cardName.trim().length < 2) next.cardName = "Name on card is required.";
    if (!luhnCheck(cardDigits) || cardDigits.length < 15)
      next.cardNumber = "Enter a valid card number (try 4242 4242 4242 4242).";
    const expMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(form.expiry);
    if (!expMatch) {
      next.expiry = "MM/YY, please.";
    } else {
      const month = Number(expMatch[1]);
      const year = 2000 + Number(expMatch[2]);
      const now = new Date();
      const cardDate = new Date(year, month - 1, 28);
      if (cardDate < now) next.expiry = "That card has expired.";
    }
    if (!/^\d{3,4}$/.test(form.cvc)) next.cvc = "3–4 digits.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    if (items.length === 0) return;
    if (!validate()) {
      setSubmitError("A few fields need attention — see the red notes above.");
      return;
    }
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          region: form.region,
          zip: form.zip,
          country: form.country,
          notes: form.notes,
          items: items.map((i) => ({ slug: i.slug, size: i.size, quantity: i.qty })),
        }),
      });
      const data = (await res.json()) as { ok: boolean; orderNumber?: string; error?: string };
      if (!res.ok || !data.ok || !data.orderNumber) {
        setSubmitError(data.error ?? "Couldn't place your order. Try again?");
        setPlacing(false);
        return;
      }
      clearCart();
      router.push(`/order/${data.orderNumber}?placed=1`);
    } catch {
      setSubmitError("Network hiccup. Check your connection and try again.");
      setPlacing(false);
    }
  };

  const itemCount = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-bone-2">
          <ShoppingBag size={36} strokeWidth={1.25} className="text-smoke" />
        </div>
        <h1 className="font-display text-5xl uppercase text-ink">Bag first,<br />checkout second.</h1>
        <p className="text-[15px] text-smoke">Your bag is empty — add something baggy before hitting the register.</p>
        <Link
          href="/#drop"
          className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[13px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ember"
        >
          Shop the drop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Link href="/cart" className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-smoke transition hover:text-ink">
        <ChevronLeft size={14} /> Back to bag
      </Link>
      <h1 className="mt-3 font-display text-6xl uppercase leading-[0.9] text-ink sm:text-7xl">
        Check<span className="text-ember">out</span>
      </h1>
      <p className="mt-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-smoke">
        <Lock size={12} /> Encrypted checkout — demo store, no real charges
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* ─────────── form column ─────────── */}
        <div className="space-y-8 lg:col-span-7">
          {/* 01 contact */}
          <fieldset className="rounded-3xl border border-ink/10 bg-white/50 p-6">
            <legend className="sr-only">Contact</legend>
            <p className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              01 — Contact <span className="text-smoke/70">Receipt goes here</span>
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="email" className={LABEL}>Email address *</label>
                <input id="email" type="email" required placeholder="you@example.com" value={form.email} onChange={set("email")} className={INPUT} autoComplete="email" />
                {errors.email && <p className={ERROR}><AlertCircle size={12} />{errors.email}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="phone" className={LABEL}>Phone <span className="normal-case text-smoke/60">(optional, for courier pings)</span></label>
                <input id="phone" type="tel" placeholder="+1 (555) 000-0000" value={form.phone} onChange={set("phone")} className={INPUT} autoComplete="tel" />
              </div>
            </div>
          </fieldset>

          {/* 02 shipping */}
          <fieldset className="rounded-3xl border border-ink/10 bg-white/50 p-6">
            <legend className="sr-only">Shipping address</legend>
            <p className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              02 — Ship to
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className={LABEL}>Full name *</label>
                <input id="name" required placeholder="Alex Slacker" value={form.name} onChange={set("name")} className={INPUT} autoComplete="name" />
                {errors.name && <p className={ERROR}><AlertCircle size={12} />{errors.name}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className={LABEL}>Street address *</label>
                <input id="address" required placeholder="410 Slouch Lane, Apt 3B" value={form.address} onChange={set("address")} className={INPUT} autoComplete="street-address" />
                {errors.address && <p className={ERROR}><AlertCircle size={12} />{errors.address}</p>}
              </div>
              <div>
                <label htmlFor="city" className={LABEL}>City *</label>
                <input id="city" required placeholder="Los Angeles" value={form.city} onChange={set("city")} className={INPUT} autoComplete="address-level2" />
                {errors.city && <p className={ERROR}><AlertCircle size={12} />{errors.city}</p>}
              </div>
              <div>
                <label htmlFor="region" className={LABEL}>State / Region *</label>
                <input id="region" required placeholder="CA" value={form.region} onChange={set("region")} className={INPUT} autoComplete="address-level1" />
                {errors.region && <p className={ERROR}><AlertCircle size={12} />{errors.region}</p>}
              </div>
              <div>
                <label htmlFor="zip" className={LABEL}>ZIP / Postal code *</label>
                <input id="zip" required placeholder="90012" value={form.zip} onChange={set("zip")} className={INPUT} autoComplete="postal-code" />
                {errors.zip && <p className={ERROR}><AlertCircle size={12} />{errors.zip}</p>}
              </div>
              <div>
                <label htmlFor="country" className={LABEL}>Country</label>
                <select id="country" value={form.country} onChange={set("country")} className={INPUT} autoComplete="country-name">
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="notes" className={LABEL}>Delivery notes <span className="normal-case text-smoke/60">(gate code, leave at door…)</span></label>
                <textarea id="notes" rows={2} placeholder="Leave at the door, please." value={form.notes} onChange={set("notes")} className={`${INPUT} h-auto py-3`} />
              </div>
            </div>
          </fieldset>

          {/* 03 payment */}
          <fieldset className="rounded-3xl border border-ink/10 bg-ink p-6 text-bone">
            <legend className="sr-only">Payment</legend>
            <p className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.3em] text-ember">
              03 — Payment
              <span className="flex items-center gap-1.5 text-bone/50">
                {brand ? (
                  <><CreditCard size={13} /> {brand}</>
                ) : (
                  <><ShieldCheck size={13} /> 256-bit SSL</>
                )}
              </span>
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-ember/40 bg-ember/10 px-4 py-2.5 text-[11px] leading-snug text-ember">
              <Info size={13} className="mt-0.5 shrink-0" />
              Demo store — no card is charged. Use test card 4242 4242 4242 4242, any future expiry.
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cardName" className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-bone/60">Name on card *</label>
                <input id="cardName" required placeholder="ALEX R SLACKER" value={form.cardName} onChange={set("cardName")} className="h-12 w-full rounded-xl border border-bone/20 bg-ink-2 px-4 text-sm uppercase text-bone placeholder:text-bone/30 transition focus:border-ember focus:outline-none" autoComplete="cc-name" />
                {errors.cardName && <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ember"><AlertCircle size={12} />{errors.cardName}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cardNumber" className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-bone/60">Card number *</label>
                <div className="relative">
                  <input id="cardNumber" required inputMode="numeric" placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={set("cardNumber")} className="h-12 w-full rounded-xl border border-bone/20 bg-ink-2 px-4 pr-12 font-mono tracking-[0.12em] text-bone placeholder:text-bone/25 transition focus:border-ember focus:outline-none" autoComplete="cc-number" />
                  <CreditCard size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-bone/40" />
                </div>
                {errors.cardNumber && <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ember"><AlertCircle size={12} />{errors.cardNumber}</p>}
              </div>
              <div>
                <label htmlFor="expiry" className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-bone/60">Expiry *</label>
                <input id="expiry" required inputMode="numeric" placeholder="12/29" value={form.expiry} onChange={set("expiry")} className="h-12 w-full rounded-xl border border-bone/20 bg-ink-2 px-4 font-mono tracking-[0.12em] text-bone placeholder:text-bone/25 transition focus:border-ember focus:outline-none" autoComplete="cc-exp" />
                {errors.expiry && <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ember"><AlertCircle size={12} />{errors.expiry}</p>}
              </div>
              <div>
                <label htmlFor="cvc" className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-bone/60">CVC *</label>
                <input id="cvc" required inputMode="numeric" placeholder="424" value={form.cvc} onChange={set("cvc")} className="h-12 w-full rounded-xl border border-bone/20 bg-ink-2 px-4 font-mono tracking-[0.12em] text-bone placeholder:text-bone/25 transition focus:border-ember focus:outline-none" autoComplete="cc-csc" />
                {errors.cvc && <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ember"><AlertCircle size={12} />{errors.cvc}</p>}
              </div>
            </div>
          </fieldset>

          {submitError && (
            <div role="alert" className="flex items-center gap-3 rounded-2xl border border-ember-deep/40 bg-ember/10 px-5 py-4 text-sm font-semibold text-ember-deep">
              <AlertCircle size={18} className="shrink-0" /> {submitError}
            </div>
          )}
        </div>

        {/* ─────────── summary column ─────────── */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2rem] border border-ink/10 bg-white/60 p-6">
            <h2 className="flex items-center justify-between font-display text-2xl uppercase text-ink">
              Your Order
              <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-bone">{itemCount}</span>
            </h2>
            <ul className="slim-scroll mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
              {items.map((line) => (
                <li key={`${line.slug}-${line.size}`} className="flex items-center gap-4">
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-bone-2">
                    <Image src={line.image} alt={line.name} fill sizes="64px" className="object-cover" />
                    <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-bone">
                      {line.qty}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold uppercase tracking-wide text-ink">{line.name}</span>
                    <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke">{line.color} · Size {line.size}</span>
                  </span>
                  <span className="text-sm font-bold tabular-nums text-ink">{formatPrice(line.priceCents * line.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="stitch my-5" />
            <dl className="space-y-2 text-sm text-ink/80">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{shipping === 0 ? "FREE" : formatPrice(SHIPPING_FLAT)}</dd></div>
              <div className="flex justify-between text-smoke"><dt>Tax</dt><dd>Included where applicable</dd></div>
            </dl>
            <div className="mt-4 flex items-end justify-between border-t border-ink/10 pt-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-smoke">Total</span>
              <span className="font-display text-4xl tabular-nums text-ink">{formatPrice(total)}</span>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ember text-[13px] font-bold uppercase tracking-[0.22em] text-white transition hover:bg-ember-deep disabled:cursor-wait disabled:opacity-70"
            >
              {placing ? (
                <><Loader2 size={18} className="animate-spin" /> Placing your order…</>
              ) : (
                <><Lock size={16} /> Pay {formatPrice(total)}</>
              )}
            </button>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-smoke">
              <span className="flex items-center gap-1"><ShieldCheck size={11} className="text-moss" /> 256-bit SSL</span>
              <span className="flex items-center gap-1"><Check size={11} className="text-moss" /> 30-day fit gamble</span>
              <span className="flex items-center gap-1"><Truck size={11} className="text-moss" /> 48h dispatch</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
