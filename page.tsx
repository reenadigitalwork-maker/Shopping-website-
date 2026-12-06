import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/db/queries";
import { CATEGORIES, EDITORIAL_IMAGES } from "@/db/catalog";
import { ProductCard } from "@/components/product-card";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  LeafIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
} from "@/components/icons";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

const MARQUEE = [
  "Small-batch production",
  "Carbon-neutral delivery",
  "30-day returns",
  "2-year warranty",
  "Independent studios",
  "Repair, don't replace",
];

const VALUES = [
  {
    icon: TruckIcon,
    title: "Complimentary shipping",
    copy: "On every order above $150, delivered carbon-neutral in 2–4 days.",
  },
  {
    icon: LeafIcon,
    title: "Honest materials",
    copy: "Vegetable-tanned leather, undyed wool, recycled aluminium.",
  },
  {
    icon: ShieldIcon,
    title: "Kept for years",
    copy: "Two-year warranty and a repair service for everything we sell.",
  },
];

const QUOTES = [
  {
    quote:
      "The Aperture headphones are the first pair I've owned that feel like furniture — beautiful, and quietly perfect.",
    name: "Ines L.",
    detail: "Verified · Copenhagen",
  },
  {
    quote:
      "Packing is considered, delivery was fast, and the vase is somehow even better in person than on screen.",
    name: "Marcus O.",
    detail: "Verified · New York",
  },
  {
    quote:
      "Ordered the Marlow tote for work. Six months in, the leather looks better than the day it arrived.",
    name: "Sara K.",
    detail: "Verified · Berlin",
  },
];

export default async function HomePage() {
  const products = await listProducts({ sort: "rating" });
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const newArrivals = products
    .filter((product) => !product.featured)
    .slice(0, 4);
  const lamp = products.find((product) => product.slug === "lumen-table-lamp");

  const categoryImages = CATEGORIES.map((category) => {
    const match = products.find((product) => product.category === category);
    return {
      category,
      imageUrl: match?.imageUrl ?? EDITORIAL_IMAGES.hero,
    };
  });

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1.02fr_0.98fr]">
          <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
            <div className="flex items-center gap-3 animate-fade">
              <span className="h-px w-10 bg-clay" />
              <p className="eyebrow text-clay">Edition No. 12 · Autumn 2026</p>
            </div>

            <h1 className="mt-7 font-display text-[clamp(2.9rem,6.4vw,5.2rem)] leading-[0.94] animate-rise">
              Objects for a
              <br />
              slower, <em className="italic text-clay">better</em>
              <br />
              everyday.
            </h1>

            <p className="mt-7 max-w-md text-[15px] leading-relaxed text-ink-soft animate-rise">
              Audio, home objects, carry goods and wear — designed in Copenhagen
              and produced in small, honest batches with independent studios
              across Europe.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3 animate-rise">
              <Link
                href="/products"
                className="group inline-flex items-center gap-3 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.2em] text-bone transition hover:bg-clay-deep"
              >
                Shop the edit
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/products?category=Home"
                className="inline-flex items-center gap-2 border border-line bg-transparent px-7 py-4 text-[11px] uppercase tracking-[0.2em] text-ink transition hover:border-ink hover:bg-paper"
              >
                The home study
                <ArrowUpRightIcon className="size-4" />
              </Link>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                ["18", "Independent studios"],
                ["4.8/5", "From 2,400 homes"],
                ["1% ", "Back to the makers"],
              ].map(([stat, label]) => (
                <div key={label}>
                  <dt className="font-display text-2xl">{stat}</dt>
                  <dd className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative min-h-[440px] overflow-hidden bg-sand lg:min-h-[720px]">
            <Image
              src={EDITORIAL_IMAGES.hero}
              alt="A sunlit studio interior with a wooden chair"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />

            <div className="absolute left-5 top-5 flex items-center gap-2 bg-bone/90 px-3 py-2 backdrop-blur">
              <span className="size-1.5 rounded-full bg-moss" />
              <p className="text-[10px] uppercase tracking-[0.18em] text-ink">
                Autumn lookbook — shot in Copenhagen
              </p>
            </div>

            {lamp ? (
              <Link
                href={`/products/${lamp.slug}`}
                className="group absolute bottom-5 left-5 right-5 flex items-center gap-4 bg-paper/95 p-3 backdrop-blur sm:right-auto sm:max-w-[22rem]"
              >
                <div className="relative size-16 shrink-0 overflow-hidden bg-sand">
                  <Image
                    src={lamp.imageUrl}
                    alt={lamp.name}
                    fill
                    sizes="64px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <p className="eyebrow text-muted">Editor&apos;s pick</p>
                  <p className="mt-1 truncate font-display text-lg leading-tight">
                    {lamp.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {formatPrice(lamp.priceCents)} · dim-to-warm oak
                  </p>
                </div>
                <ArrowUpRightIcon className="ml-auto size-5 shrink-0 text-ink-soft transition group-hover:text-clay" />
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-b border-ink/20 bg-ink py-3.5 text-bone">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-10 text-[10px] uppercase tracking-[0.26em]"
            >
              {item}
              <StarIcon className="size-2.5 text-bone/40" />
            </span>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted">Shop by ritual</p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-tight">
              Four departments, one point of view.
            </h2>
          </div>
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ink-soft transition hover:text-clay"
          >
            All 14 objects
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger">
          {categoryImages.map(({ category, imageUrl }) => (
            <Link
              key={category}
              href={`/products?category=${category}`}
              className="group relative block aspect-[4/5] overflow-hidden bg-sand"
            >
              <Image
                src={imageUrl}
                alt={`${category} collection`}
                fill
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 24vw"
                className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-bone">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-bone/70">
                    {products.filter((p) => p.category === category).length} objects
                  </p>
                  <p className="mt-1 font-display text-2xl">{category}</p>
                </div>
                <span className="grid size-9 place-items-center rounded-full border border-bone/40 transition group-hover:bg-bone group-hover:text-ink">
                  <ArrowUpRightIcon className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="border-y border-line bg-paper/60">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-clay">The considered edit</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-tight">
                Pieces our studio keeps coming back to.
              </h2>
            </div>
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ink-soft transition hover:text-clay"
            >
              View everything
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6 stagger">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* Editorial */}
      <section className="bg-moss text-bone">
        <div className="mx-auto grid max-w-[1440px] gap-0 lg:grid-cols-2">
          <div className="relative min-h-[360px] lg:min-h-[620px]">
            <Image
              src={EDITORIAL_IMAGES.story}
              alt="Warm interior with plants and soft light"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:px-16 lg:py-24">
            <p className="eyebrow text-bone/60">The Meridian standard</p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.05]">
              Made by people,
              <br />
              not machines.
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-bone/75">
              We work with eighteen studios across Europe and Japan — ceramicists,
              leatherworkers, weavers, audio engineers. Every order is packed in
              recycled materials, and every product comes with a repair path.
            </p>

            <div className="mt-10 space-y-6">
              {[
                {
                  number: "01",
                  title: "Small runs, no waste",
                  copy: "We produce in batches of 50–200 so nothing is over-made.",
                },
                {
                  number: "02",
                  title: "Materials we can name",
                  copy: "Undyed lambswool, vegetable-tanned leather, recycled aluminium.",
                },
                {
                  number: "03",
                  title: "Designed to be repaired",
                  copy: "Spare parts and servicing for the life of the object.",
                },
              ].map((item) => (
                <div key={item.number} className="flex gap-5 border-t border-bone/15 pt-5">
                  <span className="font-display text-sm text-bone/50">{item.number}</span>
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-bone/65">{item.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted">Just arrived</p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-tight">
              New this season.
            </h2>
          </div>
          <Link
            href="/products?sort=price-desc"
            className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ink-soft transition hover:text-clay"
          >
            The full collection
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6 stagger">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-line">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:grid-cols-3 sm:px-8 lg:px-10">
          {VALUES.map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-clay" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quotes */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <StarIcon key={index} className="size-3.5 text-clay" />
          ))}
          <p className="ml-2 text-[11px] uppercase tracking-[0.16em] text-muted">
            4.8 average · 2,412 verified reviews
          </p>
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {QUOTES.map((item) => (
            <figure key={item.name} className="border-t border-line pt-6">
              <blockquote className="font-display text-lg leading-snug">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-4 text-xs text-muted">
                {item.name} · {item.detail}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Membership CTA */}
      <section className="border-t border-line bg-sand/70">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1.4fr_1fr] lg:px-10 lg:py-20">
          <div>
            <p className="eyebrow text-clay">Meridian Circle</p>
            <h2 className="mt-3 max-w-xl font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05]">
              Create an account. Keep your objects in one place.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft">
              Save your shipping details, follow your orders, and get first access
              to new editions before they are public.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.2em] text-bone transition hover:bg-clay-deep"
            >
              Create your account
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 border border-ink/25 px-7 py-4 text-[11px] uppercase tracking-[0.2em] text-ink transition hover:border-ink"
            >
              I already have one
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
