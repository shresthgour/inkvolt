import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { DivisionHub } from "@/components/home/division-hub";
import { buttonVariants } from "@/components/ui/button";
import { getDivisions } from "@/server/catalogue";

export const metadata: Metadata = {
  title: "About INKVOLT",
  description:
    "Six print divisions on one owned platform: parameter-driven sizing, instant GST pricing and proof-gated server production.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    label: "Parameter-driven catalogue",
    body: "Instead of thousands of near-duplicate SKUs for every width and height, each INKVOLT product models dynamic millimetre bounds, materials, finishes and volume tiers.",
  },
  {
    label: "Honest instant pricing",
    body: "Every quote is calculated identically on browser and server in exact decimals, rounded once at the line level, and displayed inclusive of GST.",
  },
  {
    label: "Proof before production",
    body: "Customers sign off on versioned proofs locked by cryptographic hash. Production files only unlock once the final artwork is approved.",
  },
];

export default async function AboutPage() {
  const divisions = await getDivisions();

  return (
    <main className="mx-auto grid w-full max-w-[96rem] gap-10 px-4 py-8 md:gap-14 md:px-8 md:py-12 lg:px-12">
      <header className="grid gap-4 border-b pb-8">
        <span className="spec-label text-primary font-semibold">About INKVOLT</span>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Six print divisions. One owned platform.
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base leading-relaxed md:text-lg">
          INKVOLT is built for makers, event organisers and small businesses who want transparent
          pricing, constrained online design tools and reliable production files without emailing a
          print desk back and forth.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/#quote" className={buttonVariants({ size: "lg", className: "h-11 px-5" })}>
            Price a job now <ArrowRight aria-hidden="true" />
          </Link>
          <Link
            href="/how-it-works"
            className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-5" })}
          >
            See how it works
          </Link>
        </div>
      </header>

      <section aria-labelledby="principles-heading" className="grid gap-6">
        <h2 id="principles-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
          How the platform is built
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map(({ label, body }, index) => (
            <article
              key={label}
              className="motion-reveal card-hover bg-card grid content-start gap-2 rounded-2xl border p-6 shadow-xs"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <h3 className="text-foreground text-lg font-bold">{label}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="divisions-heading" className="grid gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="divisions-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
            Our six divisions
          </h2>
          <Link
            href="/gallery"
            className="link-glide text-primary group/link inline-flex items-center gap-1 text-sm font-semibold"
          >
            Browse made-on-platform gallery{" "}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover/link:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
        <DivisionHub divisions={divisions} />
      </section>
    </main>
  );
}
