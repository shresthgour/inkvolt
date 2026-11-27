import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/product-form";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { requireAdmin } from "@/server/auth";
import { loadNewProductEditor } from "@/server/catalogue-admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "New product (admin)" };

const SYMBOL = { GBP: "£", INR: "₹" } as const;

export default function NewAdminProductPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewProductContent />
    </Suspense>
  );
}

async function NewProductContent() {
  await requireAdmin("/admin/products/new");
  const supabase = await createSupabaseServerClient();
  const [setup, { data: settings }] = await Promise.all([
    loadNewProductEditor(),
    supabase.from("settings").select("tax_label").single(),
  ]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <p className="spec-label text-muted-foreground">Catalogue</p>
          <h1 className="text-2xl font-semibold tracking-tight">New product</h1>
        </div>
        <Link href="/admin/products" className="text-sm underline underline-offset-4">
          Back to products
        </Link>
      </div>

      {setup.divisions.length === 0 ? (
        <p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
          Create a division on the Products page before adding a product.
        </p>
      ) : (
        <ProductForm
          initial={setup.initial}
          materials={setup.materials}
          pricingModel="area"
          supportsVariableData={false}
          globalTiers={setup.globalTiers}
          currencySymbol={SYMBOL[setup.currency]}
          taxLabel={settings?.tax_label ?? "GST"}
          divisions={setup.divisions}
        />
      )}
    </div>
  );
}
