"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { hexToHsv, hsvToHex, normalizeHex, type Hsv } from "@/domain/design/color";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (color: string) => void;
  label?: string;
};

/**
 * In-panel HSV + Hex color picker, replacing the OS-native <input type="color"> dialog.
 * Expands inline within the Properties panel so it never covers adjacent controls or overflows.
 */
export function ColorPicker({ value, onChange, label = "Colour" }: Props) {
  const upper = value.toUpperCase();
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(upper));
  const [hexDraft, setHexDraft] = useState(upper);
  const rootRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  // Sync internal HSV/hex draft when the selected element or a preset swatch changes externally.
  const [prevValue, setPrevValue] = useState(upper);
  if (upper !== prevValue) {
    setPrevValue(upper);
    setHexDraft(upper);
    if (hsvToHex(hsv) !== upper) {
      setHsv(hexToHsv(upper));
    }
  }

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open]);

  const commitHsv = (next: Hsv) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setHexDraft(hex);
    setPrevValue(hex);
    onChange(hex);
  };

  const updatePad = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = Math.round(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 100);
    const v = Math.round((1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))) * 100);
    commitHsv({ ...hsv, s, v });
  };

  const updateHue = (clientX: number) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const h = Math.round(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 360);
    commitHsv({ ...hsv, h });
  };

  const hueHex = hsvToHex({ h: hsv.h, s: 100, v: 100 });

  return (
    <div ref={rootRef} className={cn("grid gap-2", open && "basis-full")}>
      <button
        type="button"
        aria-label={`Custom ${label.toLowerCase()}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "bg-background hover:border-ink focus-visible:ring-ring/50 inline-flex h-7 w-fit items-center gap-1.5 rounded-full border px-2.5 font-mono text-xs transition-colors outline-none focus-visible:ring-3",
          open && "border-ink bg-muted/60",
        )}
      >
        <span
          className="size-3.5 shrink-0 rounded-full border border-black/15"
          style={{ background: upper }}
          aria-hidden="true"
        />
        <span>{upper}</span>
        <ChevronDown
          className={cn("text-muted-foreground size-3 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="region"
          aria-label={`Custom ${label.toLowerCase()} picker`}
          className="bg-muted/40 grid w-full gap-3 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="spec-label text-muted-foreground">Custom {label.toLowerCase()}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-foreground hover:bg-background rounded px-2 py-0.5 text-xs font-medium"
            >
              Done
            </button>
          </div>

          {/* Saturation / Brightness 2D pad */}
          <div
            ref={padRef}
            role="application"
            aria-label="Saturation and brightness"
            tabIndex={0}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updatePad(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) updatePad(e.clientX, e.clientY);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") commitHsv({ ...hsv, s: Math.min(100, hsv.s + 5) });
              if (e.key === "ArrowLeft") commitHsv({ ...hsv, s: Math.max(0, hsv.s - 5) });
              if (e.key === "ArrowUp") {
                e.preventDefault();
                commitHsv({ ...hsv, v: Math.min(100, hsv.v + 5) });
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                commitHsv({ ...hsv, v: Math.max(0, hsv.v - 5) });
              }
            }}
            className="relative h-32 w-full cursor-crosshair touch-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-md ring-1 ring-black/10 ring-inset"
              style={{ backgroundColor: hueHex }}
            >
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to right, #fff, transparent)" }}
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to top, #000, transparent)" }}
              />
            </div>
            <span
              className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
              style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, background: upper }}
            />
          </div>

          {/* Hue spectrum slider */}
          <div
            ref={hueRef}
            role="slider"
            aria-label="Hue"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={hsv.h}
            tabIndex={0}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updateHue(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateHue(e.clientX);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") commitHsv({ ...hsv, h: (hsv.h + 5) % 360 });
              if (e.key === "ArrowLeft") commitHsv({ ...hsv, h: (hsv.h + 355) % 360 });
            }}
            className="relative h-3 w-full cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div
              className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-black/10 ring-inset"
              style={{
                background:
                  "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
              }}
            />
            <span
              className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
              style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: hueHex }}
            />
          </div>

          {/* Hex readout */}
          <div className="flex items-center gap-2">
            <span
              className="size-8 shrink-0 rounded-md border border-black/15"
              style={{ backgroundColor: upper }}
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Hex colour code"
              value={hexDraft}
              maxLength={7}
              spellCheck={false}
              onChange={(e) => {
                const raw = e.target.value;
                setHexDraft(raw);
                const full = raw.trim().replace(/^#/, "");
                if (/^[0-9a-fA-F]{6}$/.test(full)) {
                  const norm = normalizeHex(full)!;
                  setPrevValue(norm);
                  setHsv(hexToHsv(norm));
                  onChange(norm);
                }
              }}
              onBlur={() => setHexDraft(upper)}
              className="bg-background focus-visible:ring-ring/50 h-8 min-w-0 flex-1 rounded-md border px-2.5 font-mono text-xs uppercase outline-none focus-visible:ring-3"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
