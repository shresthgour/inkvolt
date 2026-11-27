import Decimal from "decimal.js";
import { z } from "zod";

import { designDocumentSchema, type DesignDocument } from "./design/schema";

/**
 * Admin catalogue management (PRD p4 §03, p9 §14): divisions, products, sizes, materials,
 * tiers and template layouts are managed in the admin, not in code. Pure validation of the
 * forms; the database applies changes atomically. Rates stay exact decimal strings; money
 * totals are integer minor units.
 */

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug is too short")
  .max(80, "Slug is too long")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: use lowercase letters, numbers and hyphens only");

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** A non-negative decimal written with at most `places` decimals, e.g. "0.1500". */
const decimalString = (places: number, label: string) =>
  z
    .string()
    .trim()
    .regex(
      new RegExp(`^\\d{1,8}(\\.\\d{1,${places}})?$`),
      `${label}: enter a number with up to ${places} decimals`,
    );

const mm = (label: string) =>
  z.coerce
    .number({ error: `${label}: enter a size in millimetres` })
    .positive(`${label} must be more than 0 mm`)
    .max(5000, `${label} is too large`)
    .refine((v) => Number.isInteger(v * 100), `${label}: at most 2 decimals`);

const whole = (label: string, min: number, max: number) =>
  z.coerce
    .number({ error: `${label}: enter a whole number` })
    .int(`${label}: enter a whole number`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);

// -----------------------------------------------------------------------------
// Divisions
// -----------------------------------------------------------------------------

const divisionFields = {
  name: z.string().trim().min(2, "Name is too short").max(120),
  tagline: z.string().trim().max(200),
  description: z.string().trim().max(500),
  sortOrder: whole("Sort order", 0, 10_000),
  isActive: z.boolean(),
};

export const divisionCreateSchema = z.object({
  slug: slugSchema,
  ...divisionFields,
});

export const divisionUpdateSchema = z.object({
  divisionId: z.string().uuid(),
  ...divisionFields,
});

export type DivisionCreateInput = z.input<typeof divisionCreateSchema>;
export type DivisionUpdateInput = z.input<typeof divisionUpdateSchema>;

// -----------------------------------------------------------------------------
// Products
// -----------------------------------------------------------------------------

export const materialEditSchema = z.object({
  materialId: z.string().uuid(),
  offered: z.boolean(),
  isDefault: z.boolean(),
  pricePerCm2: decimalString(6, "Price per cm²"),
  pricePerUnit: decimalString(4, "Price per item"),
});

export const tierEditSchema = z.object({
  minQty: whole("Tier quantity", 2, 1_000_000),
  percentOff: z
    .string()
    .trim()
    .regex(/^\d{1,2}(\.\d{1,2})?$/, "Discount: enter a percentage such as 10 or 12.5")
    .refine((v) => Number(v) > 0 && Number(v) < 100, "Discount must be between 0 and 100%"),
});

const productCoreFields = {
  name: z.string().trim().min(2, "Name is too short").max(120),
  shortDescription: z.string().trim().max(300),
  isActive: z.boolean(),
  baseUnitPrice: decimalString(4, "Base price per item"),
  /** In major units as typed, e.g. "5.00"; stored as minor units. */
  setupFee: decimalString(2, "Setup fee"),
  variableDataUnitFee: decimalString(4, "Personalisation fee per item"),
  minWidthMm: mm("Minimum width"),
  maxWidthMm: mm("Maximum width"),
  minHeightMm: mm("Minimum height"),
  maxHeightMm: mm("Maximum height"),
  defaultWidthMm: mm("Default width"),
  defaultHeightMm: mm("Default height"),
  minQty: whole("Minimum quantity", 1, 1_000_000),
  maxQty: whole("Maximum quantity", 1, 1_000_000),
  qtyStep: whole("Quantity step", 1, 100_000),
  bleedMm: z.coerce.number().min(0).max(20),
  safeMarginMm: z.coerce.number().min(0).max(50),
  outputDpi: whole("Output DPI", 72, 1200),
  materials: z.array(materialEditSchema).min(1).max(50),
  /** Empty = this product uses the global default tiers. */
  tiers: z.array(tierEditSchema).max(20),
};

const productCoreSchema = z.object(productCoreFields);
type ProductCore = z.output<typeof productCoreSchema>;

function validateProductConsistency(p: ProductCore, ctx: z.RefinementCtx) {
  const issue = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (p.maxWidthMm < p.minWidthMm) issue("maxWidthMm", "Maximum width is below the minimum");
  if (p.maxHeightMm < p.minHeightMm) issue("maxHeightMm", "Maximum height is below the minimum");
  if (p.defaultWidthMm < p.minWidthMm || p.defaultWidthMm > p.maxWidthMm)
    issue("defaultWidthMm", "Default width must be within the size limits");
  if (p.defaultHeightMm < p.minHeightMm || p.defaultHeightMm > p.maxHeightMm)
    issue("defaultHeightMm", "Default height must be within the size limits");
  if (p.maxQty < p.minQty) issue("maxQty", "Maximum quantity is below the minimum");

  const offered = p.materials.filter((m) => m.offered);
  if (offered.length === 0) issue("materials", "Offer at least one material");
  if (offered.filter((m) => m.isDefault).length !== 1)
    issue("materials", "Choose exactly one default material among those offered");
  if (p.materials.some((m) => m.isDefault && !m.offered))
    issue("materials", "The default material must be offered");

  const sorted = [...p.tiers].sort((a, b) => a.minQty - b.minQty);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i]!.minQty === sorted[i - 1]!.minQty)
      issue("tiers", `Two discount tiers start at ${sorted[i]!.minQty}`);
    else if (Number(sorted[i]!.percentOff) <= Number(sorted[i - 1]!.percentOff))
      issue("tiers", "Larger quantities must get a larger discount");
  }
}

export const productEditSchema = productCoreSchema
  .extend({
    productId: z.string().uuid(),
  })
  .superRefine(validateProductConsistency);

export const productCreateSchema = productCoreSchema
  .extend({
    divisionId: z.string().uuid("Choose a division"),
    slug: slugSchema,
    pricingModel: z.enum(["area", "unit"]),
    allowCustomSize: z.boolean().default(true),
    orientations: z
      .array(z.enum(["portrait", "landscape"]))
      .min(1, "Select at least one orientation"),
    mirrorOutput: z.boolean().default(false),
    supportsVariableData: z.boolean().default(false),
    sortOrder: whole("Sort order", 0, 10_000).default(1),
  })
  .superRefine(validateProductConsistency);

export type ProductEditInput = z.input<typeof productEditSchema>;
export type ProductEdit = z.output<typeof productEditSchema>;
export type ProductCreateInput = z.input<typeof productCreateSchema>;
export type ProductCreate = z.output<typeof productCreateSchema>;

// -----------------------------------------------------------------------------
// Templates
// -----------------------------------------------------------------------------

const templateDocumentJson = z.string().transform((raw, ctx): DesignDocument => {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    ctx.addIssue({ code: "custom", message: "Layout JSON is not valid JSON" });
    return z.NEVER;
  }
  const checked = designDocumentSchema.safeParse(parsedJson);
  if (!checked.success) {
    const first = checked.error.issues[0];
    ctx.addIssue({
      code: "custom",
      message: `Layout JSON invalid${first ? `: ${first.path.join(".")} ${first.message}`.trim() : ""}`,
    });
    return z.NEVER;
  }
  return checked.data;
});

const templateMetaFields = {
  name: z.string().trim().min(2, "Name is too short").max(120),
  groupName: z.string().trim().max(60),
  description: z.string().trim().max(300),
  sortOrder: whole("Order", 0, 10_000),
  isActive: z.boolean(),
};

export const templateCreateSchema = z.object({
  productId: z.string().uuid("Choose a product"),
  ...templateMetaFields,
  documentJson: templateDocumentJson,
});

export const templateUpdateSchema = z.object({
  templateId: z.string().uuid(),
  ...templateMetaFields,
  documentJson: templateDocumentJson.optional(),
});

export type TemplateCreateInput = z.input<typeof templateCreateSchema>;
export type TemplateUpdateInput = z.input<typeof templateUpdateSchema>;

/** Valid starter DesignDocument JSON for a new template on a given product. */
export function starterTemplateDocument(spec: {
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  safeMarginMm: number;
}): DesignDocument {
  const w = Math.max(20, spec.widthMm);
  const h = Math.max(15, spec.heightMm);
  const safe = Math.min(spec.safeMarginMm, Math.floor(Math.min(w, h) / 4));
  const boxW = Math.max(8, w - safe * 2);
  const boxH = Math.max(6, Math.round(Math.min(18, h * 0.35)));
  return {
    version: 1,
    unit: "mm",
    trim: { w, h },
    bleed: spec.bleedMm,
    safeMargin: spec.safeMarginMm,
    background: { color: "#FFFFFF" },
    printAreas: [{ id: "main", x: 0, y: 0, w, h, shape: "rect", allowBleed: true }],
    elements: [
      {
        id: "headline",
        type: "text",
        areaId: "main",
        x: safe,
        y: Math.max(safe, Math.round((h - boxH) / 2)),
        w: boxW,
        h: boxH,
        rotation: 0,
        placeholderKey: "TITLE",
        text: "YOUR TEXT",
        fontId: "sora-bold",
        fontSize: 24,
        minFontSize: 8,
        maxFontSize: 24,
        tracking: 0,
        minTracking: -30,
        fit: "shrink",
        align: "center",
        color: "#121212",
      },
    ],
  };
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

/** "5" / "5.5" / "5.50" -> 500 / 550 / 550 minor units, exactly. */
export function toMinorUnits(major: string): number {
  return new Decimal(major).times(100).toDecimalPlaces(0).toNumber();
}

/** 1250 -> "12.50", for the edit form. */
export function fromMinorUnits(minor: number): string {
  return new Decimal(minor).dividedBy(100).toFixed(2);
}

/** Normalise a decimal string for comparison and storage: "0.150" -> "0.15". */
export function normaliseDecimal(value: string): string {
  return new Decimal(value).toString();
}

/** Database row shape written by admin_update_product / admin_create_product. */
export function toProductPatch(p: ProductCore) {
  return {
    name: p.name,
    short_description: p.shortDescription || null,
    is_active: p.isActive,
    base_unit_price: normaliseDecimal(p.baseUnitPrice),
    setup_fee_minor: toMinorUnits(p.setupFee),
    variable_data_unit_fee: normaliseDecimal(p.variableDataUnitFee),
    min_width_mm: p.minWidthMm,
    max_width_mm: p.maxWidthMm,
    min_height_mm: p.minHeightMm,
    max_height_mm: p.maxHeightMm,
    default_width_mm: p.defaultWidthMm,
    default_height_mm: p.defaultHeightMm,
    min_qty: p.minQty,
    max_qty: p.maxQty,
    qty_step: p.qtyStep,
    bleed_mm: p.bleedMm,
    safe_margin_mm: p.safeMarginMm,
    output_dpi: p.outputDpi,
  };
}

/** Which fields differ (for the audit log), comparing decimals by value. */
export function changedFields(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): Record<string, { from: unknown; to: unknown }> {
  const same = (a: unknown, b: unknown) => {
    if (a === b) return true;
    const numeric = (v: unknown) =>
      typeof v === "number" || (typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v));
    if (numeric(a) && numeric(b)) return new Decimal(String(a)).equals(new Decimal(String(b)));
    return JSON.stringify(a) === JSON.stringify(b);
  };
  const diff: Record<string, { from: unknown; to: unknown }> = {};
  for (const [key, value] of Object.entries(after)) {
    if (!same(before[key], value)) diff[key] = { from: before[key] ?? null, to: value };
  }
  return diff;
}
