"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { formatMinor } from "@/domain/money";
import { calculatePrice, type PricingRules } from "@/domain/pricing";
import { formatMajor, formatMm, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export type QuickPriceProduct = {
  rules: PricingRules;
  divisionName: string;
  presets: { label: string; width_mm: number; height_mm: number }[];
  defaultWidthMm: number;
  defaultHeightMm: number;
};

/**
 * Instant price calculator on the home page (PRD p8 §12): pick a product, a popular size and
 * a quantity, and see the tax-inclusive price immediately. "Configure in full" carries the
 * choices to the product page.
 */
export function QuickPrice({ products }: { products: QuickPriceProduct[] }) {
  const [slug, setSlug] = useState(products[0]?.rules.product.slug ?? "");
  const product = products.find((p) => p.rules.product.slug === slug) ?? products[0];
  const sizes = product?.presets.length
    ? product.presets
    : product
      ? [
          {
            label: "Standard",
            width_mm: product.defaultWidthMm,
            height_mm: product.defaultHeightMm,
          },
        ]
      : [];
  const [sizeIndex, setSizeIndex] = useState(0);
  const [quantityText, setQuantityText] = useState("100");

  if (!product) return null;
  const { rules } = product;
  const size = sizes[Math.min(sizeIndex, sizes.length - 1)]!;
  const quantity = Number(quantityText);
  const material = rules.materials.find((m) => m.isDefault) ?? rules.materials[0];

  const result =
    material && Number.isInteger(quantity) && quantity > 0
      ? calculatePrice(rules, {
          productSlug: rules.product.slug,
          widthMm: size.width_mm,
          heightMm: size.height_mm,
          materialSlug: material.slug,
          quantity,
          options: {},
          variableData: false,
        })
      : null;
  const quote = result?.ok ? result.quote : null;
  const error =
    result && !result.ok ? result.errors[0]?.message : quote ? null : "Enter a quantity.";

  const configureHref = `/p/${rules.product.slug}?${new URLSearchParams({
    w: String(size.width_mm),
    h: String(size.height_mm),
    m: material?.slug ?? "",
    q: quantityText,
  })}`;

  return (
    <div className="bg-card hover:border-primary/35 grid min-w-0 gap-4 rounded-2xl border p-4 shadow-sm transition-all duration-300 hover:shadow-md sm:p-6">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(5.5rem,.38fr)] content-start gap-3">
        <div className="grid gap-1.5">
          <label htmlFor="quick-product" className="text-sm font-medium">
            Product
          </label>
          <select
            id="quick-product"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSizeIndex(0);
              const next = products.find((p) => p.rules.product.slug === event.target.value);
              if (next && Number(quantityText) < next.rules.product.minQty) {
                setQuantityText(String(next.rules.product.minQty));
              }
            }}
            className="border-input bg-background focus-visible:ring-ring/50 h-10 w-full min-w-0 rounded-lg border px-3 text-sm outline-none focus-visible:ring-3"
          >
            {products.map((p) => (
              <option key={p.rules.product.slug} value={p.rules.product.slug}>
                {p.rules.product.name} ({p.divisionName})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="quick-quantity" className="text-sm font-medium">
            Quantity
          </label>
          <input
            id="quick-quantity"
            inputMode="numeric"
            value={quantityText}
            onChange={(event) => setQuantityText(event.target.value)}
            className="num border-input bg-background focus-visible:ring-ring/50 h-10 w-full min-w-0 rounded-lg border px-3 font-mono text-sm outline-none focus-visible:ring-3"
          />
        </div>

        <div className="col-span-2 grid gap-1.5">
          <span className="text-sm font-medium" id="quick-size-label">
            Size
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="quick-size-label">
            {sizes.map((s, index) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={index === sizeIndex}
                onClick={() => setSizeIndex(index)}
                className={cn(
                  "num cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-150 hover:-translate-y-px active:scale-[0.97] sm:text-sm",
                  index === sizeIndex
                    ? "border-primary bg-primary text-primary-foreground font-semibold shadow-2xs"
                    : "bg-background hover:border-primary/60 hover:bg-muted/50",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {material ? (
        <p className="text-muted-foreground font-mono text-xs">
          {material.name} · {formatMm(size.width_mm)} × {formatMm(size.height_mm)} mm
        </p>
      ) : null}

      <div
        className="bg-muted/50 grid min-w-0 gap-3 rounded-xl border p-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
        aria-live="polite"
      >
        {quote ? (
          <div className="grid gap-1">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <p
                key={quote.totalGrossMinor}
                data-testid="quick-price-total"
                className="font-heading num text-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 text-3xl font-bold duration-200"
              >
                {formatMinor(quote.totalGrossMinor, quote.currency)}
              </p>
              {quote.tier ? (
                <span className="bg-success/15 text-success rounded-md px-2 py-0.5 text-xs font-semibold">
                  {formatPercent(quote.tier.percentOff)} off
                </span>
              ) : null}
            </div>
            <p className="text-muted-foreground text-sm">
              {formatMajor(quote.unitGrossDisplay, quote.currency)} each · incl. {quote.taxLabel}
            </p>
          </div>
        ) : (
          <p className="text-destructive text-sm font-medium" role="status">
            {error}
          </p>
        )}
        <Link
          href={configureHref}
          className={buttonVariants({
            size: "lg",
            className: "group/cfg h-11 w-full rounded-lg px-4 sm:w-fit [&_svg]:group-hover/cfg:translate-x-1",
          })}
        >
          Configure in full
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
