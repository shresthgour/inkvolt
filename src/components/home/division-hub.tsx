import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { DivisionIcon } from "@/components/brand/division-icon";
import { StorefrontImage } from "@/components/brand/storefront-image";
import { formatMm } from "@/lib/format";
import type { DivisionSummary } from "@/server/catalogue";

/** Equal-weight product division hub (PRD p8 §12). */
export function DivisionHub({ divisions }: { divisions: DivisionSummary[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {divisions.map((division, index) => (
        <li
          key={division.id}
          className="motion-reveal min-w-0"
          style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
        >
          <Link
            href={`/d/${division.slug}`}
            className="group card-hover bg-card focus-visible:outline-ring flex h-full flex-col overflow-hidden rounded-2xl border shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="bg-muted overflow-hidden border-b">
              <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]">
                <StorefrontImage
                  slug={division.slug}
                  placement="tile"
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  fallback={
                    <div className="bg-mm-grid grid aspect-[4/3] place-items-center">
                      <DivisionIcon slug={division.slug} className="text-primary size-10" />
                    </div>
                  }
                />
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="spec-label text-muted-foreground inline-flex items-center gap-2">
                    <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-6 place-items-center rounded-md transition-colors duration-200">
                      <DivisionIcon slug={division.slug} className="size-3.5" />
                    </span>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
                <h3 className="text-foreground group-hover:text-primary mt-2 text-lg leading-tight font-bold transition-colors duration-200">
                  {division.name}
                </h3>
                {division.tagline ? (
                  <p className="text-muted-foreground mt-1 text-sm leading-snug">
                    {division.tagline}
                  </p>
                ) : null}
              </div>

              {division.sampleSize ? (
                <p className="text-muted-foreground num border-t pt-2.5 font-mono text-xs">
                  From {formatMm(division.sampleSize.widthMm)} ×{" "}
                  {formatMm(division.sampleSize.heightMm)} mm
                </p>
              ) : null}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
