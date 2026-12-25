import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <p className="font-display text-[7rem] leading-none text-outline-ink sm:text-[10rem]">404</p>
      <h1 className="font-display text-4xl uppercase leading-[0.95] text-ink sm:text-5xl">
        This fit<br />doesn&apos;t exist.
      </h1>
      <p className="max-w-xs text-[15px] text-smoke">
        Whatever was here got slouched into another dimension. Let&apos;s get you back to the drop.
      </p>
      <Link
        href="/"
        className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[13px] font-bold uppercase tracking-[0.2em] text-bone transition hover:bg-ember"
      >
        Back home <ArrowRight size={16} />
      </Link>
    </div>
  );
}
