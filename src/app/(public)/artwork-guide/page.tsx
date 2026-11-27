import { AlertTriangle, ArrowRight, CheckCircle2, FileCode2, ScanLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { SampleProof } from "@/components/home/sample-proof";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Artwork & print guide",
  description:
    "File formats, bleed, safe margins, DPI rules and font handling for preparing print-ready artwork on INKVOLT.",
  alternates: { canonical: "/artwork-guide" },
};

const SPECS = [
  {
    title: "Trim, bleed & safe margin",
    Icon: ScanLine,
    points: [
      "Trim is the finished cut size in millimetres.",
      "Bleed extends 2 mm past trim on Labels & Stickers and 3 mm on all other divisions so edge-to-edge backgrounds never leave white borders.",
      "Keep logos and key text inside the 3 mm inner safe margin.",
    ],
  },
  {
    title: "Accepted upload formats",
    Icon: FileCode2,
    points: [
      "PDF (single-page or first page of multi-page PDFs; vectors stay sharp in production).",
      "Adobe Illustrator (.ai) saved with PDF compatibility enabled.",
      "Clean SVG files (validated on the server; embedded scripts are refused).",
      "Raster PNG and JPEG images checked at their actual print dimensions.",
    ],
  },
  {
    title: "Resolution & DPI checks",
    Icon: AlertTriangle,
    points: [
      "Standard divisions output at 300 DPI; Custom Stamps and Engraved Trophy Plates output at 600 DPI.",
      "Uploaded raster artwork below 150 effective DPI triggers a quality warning.",
      "Artwork below 72 DPI at your configured size is blocked so blurry prints never enter production.",
    ],
  },
  {
    title: "Fonts, RGB & stamp mirroring",
    Icon: CheckCircle2,
    points: [
      "In-browser templates use embedded Latin print fonts (Sora Bold, Inter SemiBold, Inter Regular) with automatic shrink-to-fit.",
      "All print outputs are generated in RGB colour space.",
      "Custom Stamps are previewed forward-reading during proofing and automatically mirrored left-to-right in production files.",
    ],
  },
];

export default function ArtworkGuidePage() {
  return (
    <main className="mx-auto grid w-full max-w-[96rem] gap-10 px-4 py-8 md:gap-14 md:px-8 md:py-12 lg:px-12">
      <header className="grid gap-4 border-b pb-8">
        <span className="spec-label text-primary font-semibold">Technical specification</span>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Artwork &amp; print guide
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base leading-relaxed md:text-lg">
          What our browser designer and upload checker enforce before an order can enter proofing
          and production.
        </p>
      </header>

      <section
        aria-labelledby="anatomy-heading"
        className="bg-card grid items-center gap-8 rounded-2xl border p-6 shadow-xs md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:p-10"
      >
        <div className="grid justify-items-start gap-4">
          <span className="spec-label text-primary font-semibold">Proof anatomy</span>
          <h2 id="anatomy-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
            What you approve is what prints
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed md:text-base">
            Every proof displays the exact trim edge, bleed extension and inner safe zone. Background
            fills and full-bleed photos should reach the outer bleed edge; essential typography
            belongs inside the dashed safe margin.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/#products"
              className={buttonVariants({ size: "lg", className: "h-11 px-5" })}
            >
              Choose a product <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="/gallery"
              className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-5" })}
            >
              View sample proofs
            </Link>
          </div>
        </div>

        <div className="bg-ink rounded-xl p-6 transition-transform duration-300 ease-out hover:scale-[1.015] sm:p-8">
          <div className="crop-marks grid place-items-center p-4">
            <SampleProof />
          </div>
        </div>
      </section>

      <section aria-labelledby="specs-heading" className="grid gap-6">
        <h2 id="specs-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
          Preflight rules at a glance
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {SPECS.map(({ title, Icon, points }, index) => (
            <article
              key={title}
              className="motion-reveal card-hover group bg-card grid content-start gap-3 rounded-2xl border p-6 shadow-xs"
              style={{ animationDelay: `${Math.min(index, 4) * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-9 shrink-0 place-items-center rounded-lg transition-all duration-200 group-hover:scale-105">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <h3 className="group-hover:text-primary text-lg font-bold transition-colors">
                  {title}
                </h3>
              </div>
              <ul className="text-muted-foreground grid gap-2 text-sm leading-relaxed">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
