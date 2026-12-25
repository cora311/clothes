"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "reviews", label: "Most Reviewed" },
] as const;

export default function CatalogControls({ count }: { count: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [isPending, startTransition] = useTransition();

  // debounce search → url
  useEffect(() => {
    const handle = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const trimmed = query.trim();
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      startTransition(() => {
        router.replace(`/?${params.toString()}#drop`, { scroll: false });
      });
    }, 320);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const currentSort = searchParams.get("sort") ?? "featured";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* search */}
      <label className="group relative flex h-12 w-full max-w-sm items-center rounded-full border border-ink/15 bg-white/60 transition focus-within:border-ember">
        {isPending ? (
          <Loader2 size={17} className="absolute left-4 animate-spin text-ember" />
        ) : (
          <Search size={17} className="absolute left-4 text-smoke" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hoodies, denim, cargos…"
          aria-label="Search the catalog"
          className="h-full w-full rounded-full bg-transparent pl-11 pr-4 text-sm text-ink placeholder:text-smoke/70 focus:outline-none"
        />
      </label>

      <div className="flex items-center gap-3">
        <span className="hidden text-[11px] font-semibold uppercase tracking-[0.2em] text-smoke sm:block">
          {count} {count === 1 ? "style" : "styles"}
        </span>
        <label className="relative flex h-12 items-center gap-2 rounded-full border border-ink/15 bg-white/60 pl-4 pr-10 transition focus-within:border-ember">
          <SlidersHorizontal size={15} className="text-smoke" aria-hidden />
          <span className="sr-only">Sort products</span>
          <select
            value={currentSort}
            onChange={(e) => {
              const params = new URLSearchParams(searchParams.toString());
              if (e.target.value === "featured") params.delete("sort");
              else params.set("sort", e.target.value);
              startTransition(() => {
                router.replace(`/?${params.toString()}#drop`, { scroll: false });
              });
            }}
            className="h-full cursor-pointer appearance-none bg-transparent text-[12px] font-semibold uppercase tracking-[0.12em] text-ink focus:outline-none"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
