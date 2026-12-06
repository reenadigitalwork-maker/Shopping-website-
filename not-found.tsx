import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 px-5 py-24 text-center lg:py-32">
      <p className="eyebrow text-clay">404</p>
      <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] leading-none">
        This object has moved on.
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">
        The page you were looking for isn&apos;t here. Everything currently in the
        collection lives in the shop.
      </p>
      <Link
        href="/products"
        className="mt-2 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.2em] text-bone transition hover:bg-clay-deep"
      >
        Browse the collection
        <ArrowRightIcon className="size-4" />
      </Link>
    </div>
  );
}
