import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { StorefrontImage } from "@/components/brand/storefront-image";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { DivisionHub } from "@/components/home/division-hub";
import { QuickPrice, type QuickPriceProduct } from "@/components/home/quick-price";
import { SampleProof } from "@/components/home/sample-proof";
import { buttonVariants } from "@/components/ui/button";
import { getDivisions, getQuickPriceCatalogue } from "@/server/catalogue";
import { getGallery } from "@/server/gallery";
import { loadPricingRules } from "@/server/pricing";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    images: [
      {
        url: "/storefront/photos/share.jpg",
        width: 1200,
        height: 630,
        alt: "INKVOLT print products on a graphite worktop",
      },
    ],
  },
};

const STEPS = [
  {
    step: "01",
    title: "Configure",
    body: "Set millimetre width, height, material and quantity with live tax-inclusive pricing.",
  },
  {
    step: "02",
    title: "Artwork",
    body: "Edit inside locked printable areas in-browser or upload PDF, SVG, AI or PNG files.",
  },
  {
    step: "03",
    title: "Order",
    body: "Review your specification and pay securely with no quote forms or waiting.",
  },
  {
    step: "04",
    title: "Proof",
    body: "Check versioned proofs with trim, bleed and safe guides before signing off.",
  },
  {
    step: "05",
    title: "Production",
    body: "Print-ready 300 or 600 DPI PDFs and PNGs generate on the server after approval.",
  },
];

/** Load catalogue presets and the same pricing rules used by the product configurator. */
async function loadQuickPriceProducts(): Promise<QuickPriceProduct[]> {
  const catalogue = await getQuickPriceCatalogue();
  const entries = await Promise.all(
    catalogue.map(async ({ slug, ...presets }) => {
      const rules = await loadPricingRules(slug);
      return rules ? { ...presets, rules } : null;
    }),
  );
  return entries.filter((e): e is QuickPriceProduct => e !== null);
}

const shell = "mx-auto w-full max-w-[96rem] px-4 md:px-8 lg:px-12";

export default async function HomePage() {
  const [divisions, quickPriceProducts, gallery] = await Promise.all([
    getDivisions(),
    loadQuickPriceProducts(),
    getGallery(),
  ]);
  const showcase = gallery
    .filter((item, i) => gallery.findIndex((g) => g.division.slug === item.division.slug) === i)
    .slice(0, 6);
  const taxLabel = quickPriceProducts[0]?.rules.settings.taxLabel ?? "GST";

  return (
    <main>
      {/* 01. Studio Hero: dark graphite canvas matching the product photography seamlessly */}
      <section className="relative overflow-hidden bg-[#1a1a20] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,oklch(0.5417_0.1790_288.0332/0.22),transparent_60%)]"
        />
        <div
          className={`${shell} relative grid items-center gap-6 py-8 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] md:gap-8 md:py-12 lg:py-14`}
        >
          <div className="relative z-10 grid justify-items-start gap-5">
            <p className="spec-label motion-reveal text-[#c4b5fd]">
              06 print divisions · 01 owned platform
            </p>

            <h1
              className="font-heading motion-reveal text-[clamp(2.4rem,8vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.035em] text-white"
              style={{ animationDelay: "50ms" }}
            >
              Make it.
              <br />
              Check it.
              <br />
              Print it.
            </h1>

            <p
              className="motion-reveal max-w-[40ch] text-base leading-relaxed text-zinc-300 md:text-lg"
              style={{ animationDelay: "100ms" }}
            >
              Custom print sized in millimetres, priced live with {taxLabel}, and locked to an
              approved proof before a press ever runs.
            </p>

            <div
              className="motion-reveal flex flex-wrap items-center gap-4 pt-1"
              style={{ animationDelay: "150ms" }}
            >
              <Link
                href="#quote"
                className={buttonVariants({
                  size: "lg",
                  className: "group/cta h-11 rounded-lg px-5 shadow-md [&_svg]:group-hover/cta:translate-x-1",
                })}
              >
                Get a price <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="#products"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/20 px-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/10 active:translate-y-0"
              >
                Explore divisions
              </Link>
            </div>

            <dl
              className="motion-reveal grid w-full grid-cols-3 gap-3 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400"
              style={{ animationDelay: "200ms" }}
            >
              <div>
                <dt className="font-semibold text-white">Dynamic</dt>
                <dd>mm sizing</dd>
              </div>
              <div>
                <dt className="font-semibold text-white">Locked</dt>
                <dd>print zones</dd>
              </div>
              <div>
                <dt className="font-semibold text-white">300–600 DPI</dt>
                <dd>PDF &amp; PNG</dd>
              </div>
            </dl>
          </div>

          <div className="motion-scale-in relative min-w-0" style={{ animationDelay: "120ms" }}>
            <div className="overflow-hidden rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.01]">
              <StorefrontImage
                slug="hero"
                placement="hero"
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. Live Instant-Price Calculator */}
      <section
        id="quote"
        aria-labelledby="price-heading"
        className="bg-secondary/45 scroll-mt-16 border-b"
      >
        <div
          className={`${shell} grid items-center gap-6 py-10 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:py-14 lg:gap-12`}
        >
          <div className="grid gap-3">
            <span className="spec-label text-primary font-semibold">Instant pricing</span>
            <h2 id="price-heading" className="text-foreground text-3xl font-bold tracking-tight md:text-4xl">
              Price your print.
            </h2>
            <p className="text-secondary-foreground max-w-md text-sm leading-relaxed md:text-base">
              Pick a product, preset size and quantity. Totals update live with {taxLabel} and
              all-units volume discounts.
            </p>
            <div className="text-secondary-foreground flex flex-wrap gap-2 pt-1 font-mono text-xs">
              <span className="bg-card rounded-md border px-2.5 py-1">100+ → 10% off</span>
              <span className="bg-card rounded-md border px-2.5 py-1">250+ → 15% off</span>
              <span className="bg-card rounded-md border px-2.5 py-1">500+ → 20% off</span>
            </div>
          </div>
          {quickPriceProducts.length ? (
            <QuickPrice products={quickPriceProducts} />
          ) : (
            <p className="bg-card rounded-xl border p-4">
              No products are available to price right now.
            </p>
          )}
        </div>
      </section>

      {/* 03. Equal-weight Six-Division Product Hub */}
      <section id="products" aria-labelledby="products-heading" className="scroll-mt-16">
        <div className={`${shell} grid gap-6 py-10 md:gap-8 md:py-16`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="grid gap-1">
              <span className="spec-label text-primary font-semibold">Six divisions</span>
              <h2 id="products-heading" className="text-foreground text-3xl font-bold tracking-tight md:text-4xl">
                Find your product.
              </h2>
            </div>
            <p className="text-muted-foreground max-w-md text-sm">
              Parameter-driven products: configure custom sizes, stocks and finishes in one place.
            </p>
          </div>
          {divisions.length ? (
            <DivisionHub divisions={divisions} />
          ) : (
            <p className="text-muted-foreground rounded-xl border border-dashed p-6">
              No divisions are available right now.
            </p>
          )}
        </div>
      </section>

      {/* 04. Spec-to-press workflow + Proof anatomy */}
      <section aria-labelledby="proof-heading" className="bg-card border-y">
        <div
          className={`${shell} grid items-center gap-8 py-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:py-16 lg:gap-14`}
        >
          <div className="grid gap-6">
            <div className="grid gap-2">
              <span className="spec-label text-primary font-semibold">Workflow &amp; proofing</span>
              <h2 id="proof-heading" className="text-foreground text-3xl font-bold tracking-tight md:text-4xl">
                Check the proof. Then we print.
              </h2>
              <p className="text-muted-foreground max-w-xl text-sm leading-relaxed md:text-base">
                Trim is the finished edge, bleed protects against cut drift, and the safe margin
                holds key type clear. Production files unlock only once you approve.
              </p>
            </div>

            <ol className="divide-y border-y">
              {STEPS.map(({ step, title, body }) => (
                <li
                  key={step}
                  className="hover:bg-muted/50 group/step -mx-3 grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-3 rounded-xl px-3 py-3 transition-colors duration-200 sm:grid-cols-[2.5rem_7.5rem_minmax(0,1fr)]"
                >
                  <span className="text-primary font-mono text-xs font-semibold transition-transform duration-200 group-hover/step:translate-x-0.5">
                    {step}
                  </span>
                  <h3 className="text-foreground text-sm font-bold">{title}</h3>
                  <p className="text-muted-foreground col-start-2 text-sm sm:col-start-3">{body}</p>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/gallery"
                className={buttonVariants({
                  size: "lg",
                  className: "group/btn h-11 rounded-lg px-5 [&_svg]:group-hover/btn:translate-x-1",
                })}
              >
                Browse sample work <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/signup"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 rounded-lg px-5",
                })}
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="bg-ink rounded-2xl p-6 shadow-md transition-transform duration-300 ease-out hover:scale-[1.015] sm:p-10">
            <div className="crop-marks grid place-items-center p-4">
              <SampleProof />
            </div>
          </div>
        </div>
      </section>

      {/* 05. Real Work Gallery organised by division */}
      {showcase.length > 0 ? (
        <section aria-labelledby="gallery-heading" className={`${shell} grid gap-6 py-10 md:py-16`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="grid gap-1">
              <span className="spec-label text-primary font-semibold">Output showcase</span>
              <h2 id="gallery-heading" className="text-foreground text-3xl font-bold tracking-tight md:text-4xl">
                Made on this platform
              </h2>
            </div>
            <Link
              href="/gallery"
              className="link-glide text-primary group/link inline-flex items-center gap-1 text-sm font-semibold"
            >
              View full gallery{" "}
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover/link:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
          <GalleryGrid items={showcase} />
        </section>
      ) : null}
    </main>
  );
}
