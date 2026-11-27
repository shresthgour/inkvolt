"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { slugify, starterTemplateDocument } from "@/domain/catalogue-admin";
import { useHydrated } from "@/lib/use-hydrated";
import {
  createDivisionAction,
  createTemplateAction,
  saveTemplateAction,
  saveXeroSettingsAction,
  updateDivisionAction,
} from "@/server/actions/catalogue";

type Result = { ok: boolean; message: string } | null;

const input = "bg-background h-9 w-full min-w-0 rounded-md border px-2 text-sm";

function Message({ result }: { result: Result }) {
  if (!result) return null;
  return (
    <p
      role={result.ok ? "status" : "alert"}
      className={result.ok ? "text-sm" : "text-destructive text-sm"}
      data-testid="save-result"
    >
      {result.message}
    </p>
  );
}

/** Create a new print division (PRD p9 §14). */
export function NewDivisionForm({ nextOrder }: { nextOrder: number }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    tagline: "",
    description: "",
    sortOrder: String(nextOrder),
    isActive: true,
  });
  const ids = {
    name: useId(),
    slug: useId(),
    tagline: useId(),
    description: useId(),
    sort: useId(),
  };

  return (
    <details className="bg-card rounded-xl border p-4" data-testid="new-division">
      <summary className="cursor-pointer text-sm font-semibold">Add a new division</summary>
      <form
        className="mt-4 grid gap-3"
        data-hydrated={hydrated || undefined}
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            setResult(null);
            const outcome = await createDivisionAction(form);
            setResult(outcome);
            if (outcome.ok) {
              setForm({
                name: "",
                slug: "",
                tagline: "",
                description: "",
                sortOrder: String(nextOrder + 1),
                isActive: true,
              });
              setSlugEdited(false);
              router.refresh();
            }
          });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[2fr_1.5fr_6rem]">
          <div className="grid gap-1">
            <label htmlFor={ids.name} className="text-xs font-medium">
              Name
            </label>
            <input
              id={ids.name}
              className={input}
              value={form.name}
              placeholder="e.g. Packaging & Sleeves"
              onChange={(e) => {
                const name = e.target.value;
                setForm((f) => ({ ...f, name, slug: slugEdited ? f.slug : slugify(name) }));
              }}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.slug} className="text-xs font-medium">
              URL slug
            </label>
            <input
              id={ids.slug}
              className={`${input} font-mono`}
              value={form.slug}
              placeholder="packaging-sleeves"
              onChange={(e) => {
                setSlugEdited(true);
                setForm({ ...form, slug: e.target.value });
              }}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.sort} className="text-xs font-medium">
              Order
            </label>
            <input
              id={ids.sort}
              inputMode="numeric"
              className={input}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1">
            <label htmlFor={ids.tagline} className="text-xs font-medium">
              Tagline
            </label>
            <input
              id={ids.tagline}
              className={input}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.description} className="text-xs font-medium">
              Description
            </label>
            <input
              id={ids.description}
              className={input}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-ink size-4"
            />
            Shown in the storefront
          </label>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Creating..." : "Create division"}
          </Button>
        </div>
        <Message result={result} />
      </form>
    </details>
  );
}

/** Inline editor for an existing division. */
export function DivisionEditor({
  division,
}: {
  division: {
    id: string;
    name: string;
    tagline: string | null;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
  };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(null);
  const [form, setForm] = useState({
    name: division.name,
    tagline: division.tagline ?? "",
    description: division.description ?? "",
    sortOrder: String(division.sortOrder),
    isActive: division.isActive,
  });
  const ids = { name: useId(), tagline: useId(), description: useId(), sort: useId() };

  return (
    <details className="text-sm">
      <summary className="text-muted-foreground hover:text-foreground cursor-pointer text-xs underline underline-offset-4">
        Edit division
      </summary>
      <form
        className="bg-card mt-2 grid gap-3 rounded-xl border p-4"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            setResult(null);
            const outcome = await updateDivisionAction({ divisionId: division.id, ...form });
            setResult(outcome);
            if (outcome.ok) router.refresh();
          });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[2fr_6rem]">
          <div className="grid gap-1">
            <label htmlFor={ids.name} className="text-xs font-medium">
              Name
            </label>
            <input
              id={ids.name}
              className={input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.sort} className="text-xs font-medium">
              Order
            </label>
            <input
              id={ids.sort}
              inputMode="numeric"
              className={input}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1">
            <label htmlFor={ids.tagline} className="text-xs font-medium">
              Tagline
            </label>
            <input
              id={ids.tagline}
              className={input}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.description} className="text-xs font-medium">
              Description
            </label>
            <input
              id={ids.description}
              className={input}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-ink size-4"
            />
            Shown in the storefront
          </label>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving..." : "Save division"}
          </Button>
        </div>
        <Message result={result} />
      </form>
    </details>
  );
}

export type TemplateProductOption = {
  id: string;
  name: string;
  defaultWidthMm: number;
  defaultHeightMm: number;
  bleedMm: number;
  safeMarginMm: number;
};

/** Create a new design template with a validated DesignDocument JSON layout. */
export function NewTemplateForm({ products }: { products: TemplateProductOption[] }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(null);
  const first = products[0];
  const starterFor = (product: TemplateProductOption | undefined) =>
    product
      ? JSON.stringify(
          starterTemplateDocument({
            widthMm: product.defaultWidthMm,
            heightMm: product.defaultHeightMm,
            bleedMm: product.bleedMm,
            safeMarginMm: product.safeMarginMm,
          }),
          null,
          2,
        )
      : "{}";

  const [form, setForm] = useState({
    productId: first?.id ?? "",
    name: "",
    groupName: "",
    description: "",
    sortOrder: "1",
    isActive: true,
    documentJson: starterFor(first),
  });
  const ids = {
    product: useId(),
    name: useId(),
    group: useId(),
    description: useId(),
    sort: useId(),
    json: useId(),
  };

  if (products.length === 0) return null;

  return (
    <details className="bg-card rounded-xl border p-4" data-testid="new-template">
      <summary className="cursor-pointer text-sm font-semibold">Add a new template</summary>
      <form
        className="mt-4 grid gap-3"
        data-hydrated={hydrated || undefined}
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            setResult(null);
            const outcome = await createTemplateAction(form);
            setResult(outcome);
            if (outcome.ok) {
              const currentProduct = products.find((p) => p.id === form.productId) ?? first;
              setForm({
                productId: currentProduct?.id ?? "",
                name: "",
                groupName: "",
                description: "",
                sortOrder: "1",
                isActive: true,
                documentJson: starterFor(currentProduct),
              });
              router.refresh();
            }
          });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[1.5fr_2fr_1fr_6rem]">
          <div className="grid gap-1">
            <label htmlFor={ids.product} className="text-xs font-medium">
              Product
            </label>
            <select
              id={ids.product}
              className={input}
              value={form.productId}
              onChange={(e) => {
                const product = products.find((p) => p.id === e.target.value);
                setForm({
                  ...form,
                  productId: e.target.value,
                  documentJson: starterFor(product),
                });
              }}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.name} className="text-xs font-medium">
              Name
            </label>
            <input
              id={ids.name}
              className={input}
              value={form.name}
              placeholder="e.g. Marathon Bib"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.group} className="text-xs font-medium">
              Group
            </label>
            <input
              id={ids.group}
              className={input}
              value={form.groupName}
              placeholder="e.g. Running"
              onChange={(e) => setForm({ ...form, groupName: e.target.value })}
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={ids.sort} className="text-xs font-medium">
              Order
            </label>
            <input
              id={ids.sort}
              inputMode="numeric"
              className={input}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </div>
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.description} className="text-xs font-medium">
            Description
          </label>
          <input
            id={ids.description}
            className={input}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.json} className="text-xs font-medium">
            Layout JSON (DesignDocument v1)
          </label>
          <textarea
            id={ids.json}
            rows={8}
            spellCheck={false}
            className="bg-background w-full rounded-md border p-2 font-mono text-xs"
            value={form.documentJson}
            onChange={(e) => setForm({ ...form, documentJson: e.target.value })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-ink size-4"
            />
            Shown to customers
          </label>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Creating..." : "Create template"}
          </Button>
        </div>
        <Message result={result} />
      </form>
    </details>
  );
}

/** Edit a template's name, group, description, order, visibility and layout JSON. */
export function TemplateEditor({
  template,
}: {
  template: {
    id: string;
    name: string;
    groupName: string | null;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
    document: unknown;
  };
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(null);
  const initialJson = JSON.stringify(template.document, null, 2);
  const [form, setForm] = useState({
    name: template.name,
    groupName: template.groupName ?? "",
    description: template.description ?? "",
    sortOrder: String(template.sortOrder),
    isActive: template.isActive,
    documentJson: initialJson,
  });
  const ids = {
    name: useId(),
    group: useId(),
    description: useId(),
    sort: useId(),
    json: useId(),
  };

  return (
    <form
      className="grid gap-3"
      data-hydrated={hydrated || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          setResult(null);
          const payload = {
            templateId: template.id,
            name: form.name,
            groupName: form.groupName,
            description: form.description,
            sortOrder: form.sortOrder,
            isActive: form.isActive,
            ...(form.documentJson !== initialJson ? { documentJson: form.documentJson } : {}),
          };
          const outcome = await saveTemplateAction(payload);
          setResult(outcome);
          if (outcome.ok) router.refresh();
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_6rem]">
        <div className="grid gap-1">
          <label htmlFor={ids.name} className="text-xs font-medium">
            Name
          </label>
          <input
            id={ids.name}
            className={input}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.group} className="text-xs font-medium">
            Group
          </label>
          <input
            id={ids.group}
            className={input}
            value={form.groupName}
            placeholder="e.g. Running"
            onChange={(e) => setForm({ ...form, groupName: e.target.value })}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.sort} className="text-xs font-medium">
            Order
          </label>
          <input
            id={ids.sort}
            inputMode="numeric"
            className={input}
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
          />
        </div>
      </div>
      <div className="grid gap-1">
        <label htmlFor={ids.description} className="text-xs font-medium">
          Description
        </label>
        <input
          id={ids.description}
          className={input}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <details className="text-xs">
        <summary className="text-muted-foreground hover:text-foreground cursor-pointer font-medium">
          Edit layout JSON
        </summary>
        <div className="mt-2 grid gap-1">
          <label htmlFor={ids.json} className="sr-only">
            Layout JSON
          </label>
          <textarea
            id={ids.json}
            rows={10}
            spellCheck={false}
            className="bg-background w-full rounded-md border p-2 font-mono text-xs"
            value={form.documentJson}
            onChange={(e) => setForm({ ...form, documentJson: e.target.value })}
          />
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="accent-ink size-4"
          />
          Shown to customers
        </label>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
      <Message result={result} />
    </form>
  );
}

/** Xero import settings used by the CSV export. */
export function XeroSettingsForm({
  initial,
}: {
  initial: { salesAccountCode: string; taxType: string; trackingName: string };
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(null);
  const [form, setForm] = useState(initial);
  const ids = { account: useId(), tax: useId(), tracking: useId() };
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          setResult(null);
          setResult(await saveXeroSettingsAction(form));
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-1">
          <label htmlFor={ids.account} className="text-xs font-medium">
            Sales account code
          </label>
          <input
            id={ids.account}
            className={input}
            value={form.salesAccountCode}
            onChange={(e) => setForm({ ...form, salesAccountCode: e.target.value })}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.tax} className="text-xs font-medium">
            Tax rate name in Xero
          </label>
          <input
            id={ids.tax}
            className={input}
            value={form.taxType}
            onChange={(e) => setForm({ ...form, taxType: e.target.value })}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={ids.tracking} className="text-xs font-medium">
            Tracking category (divisions)
          </label>
          <input
            id={ids.tracking}
            className={input}
            value={form.trackingName}
            placeholder="Leave empty for none"
            onChange={(e) => setForm({ ...form, trackingName: e.target.value })}
          />
        </div>
      </div>
      <Button type="submit" size="sm" variant="outline" className="w-fit" disabled={pending}>
        {pending ? "Saving…" : "Save Xero settings"}
      </Button>
      <Message result={result} />
    </form>
  );
}
