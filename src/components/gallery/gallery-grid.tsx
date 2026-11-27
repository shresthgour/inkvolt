import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { GalleryItem } from "@/server/gallery";

/**
 * Gallery cards: each piece sits on a cutting-mat background like a print on the bench.
 * Items without a real photo are rendered by the print engine and labelled "Sample work"
 * (DECISIONS D-19).
 */
export function GalleryGrid({
  items,
  headingLevel = 3,
}: {
  items: GalleryItem[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="gallery-grid">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="motion-reveal"
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        >
          <figure className="group card-hover bg-card focus-within:border-primary grid h-full overflow-hidden rounded-2xl border shadow-xs">
            <div className="bg-muted bg-mm-grid relative aspect-[4/3] overflow-hidden border-b">
              {/* eslint-disable-next-line @next/next/no-img-element -- rendered on demand by our print engine and CDN-cached */}
              <img
                src={item.imageUrl}
                alt={`${item.title}: ${item.product.name}`}
                width={item.width}
                height={item.height}
                loading={index < 3 ? "eager" : "lazy"}
                decoding="async"
                // Fitted inside the frame; drop-shadow follows the piece, not the letterbox.
                className="absolute inset-6 m-auto h-[calc(100%-3rem)] w-[calc(100%-3rem)] object-contain drop-shadow-[0_6px_12px_rgb(0_0_0/0.22)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
              />
              {item.isSample ? (
                <span
                  title="Print-engine sample"
                  className="bg-ink text-paper absolute right-2.5 bottom-2.5 rounded-md px-2 py-0.5 font-mono text-[0.6875rem]"
                >
                  Sample work
                </span>
              ) : null}
            </div>
            <figcaption className="grid content-start gap-1 p-4 sm:p-5">
              <p className="spec-label text-muted-foreground">{item.division.name}</p>
              <Heading className="text-foreground text-base font-bold">{item.title}</Heading>
              {item.caption ? (
                <p className="text-muted-foreground text-sm leading-snug">{item.caption}</p>
              ) : null}
              <Link
                href={`/p/${item.product.slug}`}
                className="link-glide text-primary mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold"
              >
                Make one like this
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
                <span className="sr-only">: {item.product.name}</span>
              </Link>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
