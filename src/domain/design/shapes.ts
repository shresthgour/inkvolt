import type { ShapeKind } from "./schema";

export const SHAPE_LABELS: Record<ShapeKind, string> = {
  rect: "Rectangle",
  rounded: "Rounded",
  ellipse: "Circle",
  triangle: "Triangle",
  diamond: "Diamond",
  star: "Star",
};

const n = (v: number) => Number(v.toFixed(4));

// Cubic Bezier circle approximation constant (4 * (sqrt(2) - 1) / 3).
const KAPPA = 0.5522847498;

/**
 * SVG path for a shape centred at (0, 0) inside [-w/2, w/2] x [-h/2, h/2].
 * Uses only M, L, C and Z commands so browser Konva, SVG/resvg and pdf-lib draw identically.
 */
export function centeredShapeSvgPath(shape: ShapeKind, w: number, h: number): string {
  const hw = w / 2;
  const hh = h / 2;

  switch (shape) {
    case "rect":
      return `M ${n(-hw)} ${n(-hh)} L ${n(hw)} ${n(-hh)} L ${n(hw)} ${n(hh)} L ${n(-hw)} ${n(hh)} Z`;

    case "rounded": {
      const r = Math.min(hw, hh) * 0.35;
      const k = r * KAPPA;
      return [
        `M ${n(-hw + r)} ${n(-hh)}`,
        `L ${n(hw - r)} ${n(-hh)}`,
        `C ${n(hw - r + k)} ${n(-hh)} ${n(hw)} ${n(-hh + r - k)} ${n(hw)} ${n(-hh + r)}`,
        `L ${n(hw)} ${n(hh - r)}`,
        `C ${n(hw)} ${n(hh - r + k)} ${n(hw - r + k)} ${n(hh)} ${n(hw - r)} ${n(hh)}`,
        `L ${n(-hw + r)} ${n(hh)}`,
        `C ${n(-hw + r - k)} ${n(hh)} ${n(-hw)} ${n(hh - r + k)} ${n(-hw)} ${n(hh - r)}`,
        `L ${n(-hw)} ${n(-hh + r)}`,
        `C ${n(-hw)} ${n(-hh + r - k)} ${n(-hw + r - k)} ${n(-hh)} ${n(-hw + r)} ${n(-hh)}`,
        "Z",
      ].join(" ");
    }

    case "ellipse": {
      const kx = hw * KAPPA;
      const ky = hh * KAPPA;
      return [
        `M 0 ${n(-hh)}`,
        `C ${n(kx)} ${n(-hh)} ${n(hw)} ${n(-ky)} ${n(hw)} 0`,
        `C ${n(hw)} ${n(ky)} ${n(kx)} ${n(hh)} 0 ${n(hh)}`,
        `C ${n(-kx)} ${n(hh)} ${n(-hw)} ${n(ky)} ${n(-hw)} 0`,
        `C ${n(-hw)} ${n(-ky)} ${n(-kx)} ${n(-hh)} 0 ${n(-hh)}`,
        "Z",
      ].join(" ");
    }

    case "triangle":
      return `M 0 ${n(-hh)} L ${n(hw)} ${n(hh)} L ${n(-hw)} ${n(hh)} Z`;

    case "diamond":
      return `M 0 ${n(-hh)} L ${n(hw)} 0 L 0 ${n(hh)} L ${n(-hw)} 0 Z`;

    case "star": {
      const inner = 0.42;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 1 : inner;
        const x = n(Math.cos(angle) * r * hw);
        const y = n(Math.sin(angle) * r * hh);
        pts.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
      }
      pts.push("Z");
      return pts.join(" ");
    }
  }
}
