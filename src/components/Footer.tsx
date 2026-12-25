import Link from "next/link";
import { Camera, AtSign, Play, CreditCard, ShieldCheck, Truck } from "lucide-react";
import NewsletterForm from "./NewsletterForm";

const SHOP_LINKS = [
  { label: "The Drop", href: "/#drop" },
  { label: "Fleece", href: "/?category=Fleece#drop" },
  { label: "Denim", href: "/?category=Denim#drop" },
  { label: "Bottoms", href: "/?category=Bottoms#drop" },
  { label: "Tops", href: "/?category=Tops#drop" },
  { label: "Outerwear", href: "/?category=Outerwear#drop" },
];

const HELP_LINKS = [
  { label: "Fit Guide", href: "/products/slump-heavyweight-hoodie#fit" },
  { label: "Shipping & Returns", href: "/checkout" },
  { label: "30-Day Slack Guarantee", href: "/checkout" },
  { label: "Care Instructions", href: "/products/slump-heavyweight-hoodie" },
  { label: "Size Exchanges", href: "/checkout" },
];

const COMPANY_LINKS = [
  { label: "Our Story", href: "/#manifesto" },
  { label: "Lookbook", href: "/#drop" },
  { label: "Wholesale", href: "/#manifesto" },
  { label: "Careers", href: "/#manifesto" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-bone">
      {/* newsletter band */}
      <div className="mx-auto flex max-w-7xl flex-col gap-6 border-b border-bone/10 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-display text-3xl uppercase leading-none text-bone sm:text-4xl">
            Join the<br />
            <span className="text-ember">Loose Side</span>
          </h3>
          <p className="mt-2 max-w-xs text-sm text-bone/60">
            Early drops, fit secrets and 10% off your first order. Unsubscribe whenever — we get it.
          </p>
        </div>
        <NewsletterForm />
      </div>

      {/* link columns */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-4xl text-bone">SLACK<span className="text-ember">.</span></p>
          <p className="mt-3 max-w-[24ch] text-sm leading-relaxed text-bone/60">
            The baggy clothing co. Cut wide on purpose since 2019. Every garment garment-dyed, washed and stress-tested on actual slouches.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Camera, AtSign, Play].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social media"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-bone/15 text-bone/70 transition hover:border-ember hover:text-ember"
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Shop">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-bone/40">Shop</p>
          <ul className="mt-3 flex flex-col gap-2">
            {SHOP_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm text-bone/75 transition hover:text-ember">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-bone/40">Help</p>
          <ul className="mt-3 flex flex-col gap-2">
            {HELP_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm text-bone/75 transition hover:text-ember">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-bone/40">Company</p>
          <ul className="mt-3 flex flex-col gap-2">
            {COMPANY_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm text-bone/75 transition hover:text-ember">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* trust badges + legal */}
      <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-bone/10 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="text-[11px] uppercase tracking-[0.18em] text-bone/40">
          © {new Date().getFullYear()} SLACK Baggy Clothing Co. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.14em] text-bone/50">
          <span className="flex items-center gap-1.5"><Truck size={13} /> Free ship $150+</span>
          <span className="flex items-center gap-1.5"><ShieldCheck size={13} /> Secure checkout</span>
          <span className="flex items-center gap-1.5"><CreditCard size={13} /> Visa · Mastercard · Amex</span>
        </div>
      </div>

      {/* watermark */}
      <div aria-hidden className="pointer-events-none select-none border-t border-bone/5">
        <p className="mx-auto max-w-7xl px-4 text-center font-display text-[19vw] leading-[0.8] text-bone/[0.04] sm:px-6">
          SLACK
        </p>
      </div>
    </footer>
  );
}
