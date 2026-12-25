"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X, Search } from "lucide-react";
import { useCart } from "@/lib/cart-context";

const ANNOUNCEMENTS = [
  "Free shipping over $150",
  "30-day loose-fit guarantee",
  "New drop every Friday 8PM EST",
  "Student discount: 10% off with ID.me",
];

const NAV_LINKS = [
  { href: "/#drop", label: "The Drop" },
  { href: "/?category=Fleece#drop", label: "Fleece" },
  { href: "/?category=Denim#drop", label: "Denim" },
  { href: "/?category=Bottoms#drop", label: "Bottoms" },
  { href: "/?category=Outerwear#drop", label: "Outerwear" },
];

export default function Navbar() {
  const { count, openCart } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* announcement marquee */}
      <div className="overflow-hidden bg-ink py-1.5 text-bone marquee-paused select-none">
        <div className="animate-marquee flex w-max whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center"
            >
              {ANNOUNCEMENTS.map((text) => (
                <span
                  key={`${copy}-${text}`}
                  className="mx-6 flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] uppercase"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* main bar */}
      <div
        className={`border-b border-ink/10 bg-bone/90 backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? "shadow-[0_8px_30px_rgba(23,19,16,0.08)]" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* mobile menu toggle */}
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-ink/5 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* wordmark */}
          <Link
            href="/"
            className="group flex items-baseline gap-2 font-display leading-none tracking-tight text-ink"
            aria-label="SLACK — home"
          >
            <span className="text-[34px] sm:text-4xl transition-colors duration-300 group-hover:text-ember">
              SLACK
            </span>
            <span className="hidden text-[10px] font-sans font-semibold uppercase tracking-[0.28em] text-smoke sm:block">
              Baggy Co.
            </span>
          </Link>

          {/* desktop nav */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Shop categories">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/80 transition hover:text-ember"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              className="hidden h-11 w-11 items-center justify-center rounded-full transition hover:bg-ink/5 sm:flex"
              aria-label="Search catalog"
              onClick={() => {
                window.location.href = "/#drop";
              }}
            >
              <Search size={20} strokeWidth={1.75} />
            </button>

            <button
              onClick={openCart}
              className="relative flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-bone transition hover:bg-ember"
              aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
            >
              <ShoppingBag size={19} strokeWidth={1.75} />
              <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">
                Bag
              </span>
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-ember px-1.5 text-[11px] font-bold text-white transition">
                {count}
              </span>
            </button>
          </div>
        </div>

        {/* mobile nav panel */}
        {menuOpen && (
          <div className="border-t border-ink/10 bg-bone px-6 py-5 md:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="border-b border-ink/10 py-4 font-display text-2xl uppercase tracking-wide text-ink transition last:border-0 hover:text-ember"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <p className="pt-4 text-[11px] uppercase tracking-[0.2em] text-smoke">
              Free shipping over $150 · 30-day returns
            </p>
          </div>
        )}
      </div>
    </header>
  );
}
