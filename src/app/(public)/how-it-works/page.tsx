import {
  ArrowRight,
  CheckCheck,
  FilePenLine,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Ruler,
  WalletCards,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How INKVOLT takes custom print from live millimetre pricing and browser design to versioned proof approval and server-side production files.",
  alternates: { canonical: "/how-it-works" },
};

const STAGES = [
  {
    step: "01",
    title: "Configure by exact dimensions",
    body: "Choose any product division and enter width, height, stock material, finish options and quantity. Prices recalculate live on every change with tax and volume tiers included.",
    Icon: Ruler,
  },
  {
    step: "02",
    title: "Design online or upload artwork",
    body: "Use the in-browser editor locked to safe printable zones with shrink-to-fit text, or upload print-ready PDF, SVG, Adobe Illustrator (.ai) or high-resolution PNG files.",
    Icon: FilePenLine,
  },
  {
    step: "03",
    title: "Instant checkout, no waiting",
    body: "No quote forms or manual email estimates. Review your exact total and complete payment through Stripe Checkout against your customer account.",
    Icon: WalletCards,
  },
  {
    step: "04",
    title: "Versioned proof approval gate",
    body: "Proof v1 is generated with trim, bleed and safe-area guides plus a watermark. Request revisions as needed; production stays locked until you approve the exact version.",
    Icon: CheckCheck,
  },
  {
    step: "05",
    title: "Server-side print output",
    body: "Once approved, our print engine renders deterministic 300 or 600 DPI PNGs and vector PDFs with TrimBox and BleedBox metadata (and automatic mirroring for stamps).",
    Icon: Printer,
  },
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto grid w-full max-w-[96rem] gap-10 px-4 py-8 md:gap-14 md:px-8 md:py-12 lg:px-12">
      <header className="grid gap-4 border-b pb-8">
        <span className="spec-label text-primary font-semibold">Workflow · Spec to press</span>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          How INKVOLT works
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base leading-relaxed md:text-lg">
          One owned platform connecting live quoting, print-constrained design, versioned proof
          sign-off and server-side production rendering.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/#quote" className={buttonVariants({ size: "lg", className: "h-11 px-5" })}>
            Try the price calculator <ArrowRight aria-hidden="true" />
          </Link>
          <Link
            href="/artwork-guide"
            className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-5" })}
          >
            Read the artwork guide
          </Link>
        </div>
      </header>

      <section aria-labelledby="stages-heading" className="grid gap-6">
        <div className="grid gap-1">
          <span className="spec-label text-primary font-semibold">Five-stage pipeline</span>
          <h2 id="stages-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
            Every order moves through one tracked sequence
          </h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {STAGES.map(({ step, title, body, Icon }, index) => (
            <li
              key={step}
              className="motion-reveal card-hover group bg-card flex flex-col gap-3 rounded-2xl border p-5 shadow-xs"
              style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-10 place-items-center rounded-xl transition-all duration-200 group-hover:scale-105">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="spec-label text-muted-foreground">Stage {step}</span>
              </div>
              <h3 className="text-foreground group-hover:text-primary text-lg font-bold transition-colors">
                {title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="special-workflows"
        className="grid gap-6 md:grid-cols-2"
      >
        <div className="card-hover group bg-card grid content-start gap-3 rounded-2xl border p-6 shadow-xs">
          <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-10 place-items-center rounded-xl transition-all duration-200 group-hover:scale-105">
            <FileSpreadsheet className="size-5" aria-hidden="true" />
          </span>
          <h2 id="special-workflows" className="text-xl font-bold">
            Variable-data CSV merge for events
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Ordering Race Numbers or MTB Number Boards? Upload a CSV entry list up to 100 rows and
            map columns directly to placeholders like bib number and rider name. Every row is
            checked for fit before checkout and receives its own proof page and print-ready output
            file.
          </p>
          <Link
            href="/d/race-event-numbers"
            className="link-glide text-primary mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold"
          >
            Explore Race &amp; Event Numbers{" "}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="card-hover group bg-card grid content-start gap-3 rounded-2xl border p-6 shadow-xs">
          <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-10 place-items-center rounded-xl transition-all duration-200 group-hover:scale-105">
            <RotateCcw className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold">One-click repeat ordering</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Every approved proof and saved design stays in your account. Reorder any past job at
            today&apos;s catalogue pricing by confirming the artwork is unchanged: once paid, it
            reuses the verified snapshot hash and skips waiting for a second proof cycle.
          </p>
          <Link
            href="/account"
            className="link-glide text-primary mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold"
          >
            Go to My account{" "}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}
