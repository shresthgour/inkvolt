import { describe, expect, it } from "vitest";

import { hexToHsv, hsvToHex, normalizeHex } from "./color";

describe("design color conversions", () => {
  it("normalises 3-digit and 6-digit hex strings", () => {
    expect(normalizeHex("ff4d00")).toBe("#FF4D00");
    expect(normalizeHex("#abc")).toBe("#AABBCC");
    expect(normalizeHex("invalid")).toBeNull();
  });

  it("round-trips primary and neutral colours between hex and HSV", () => {
    for (const hex of ["#FF0000", "#00FF00", "#0000FF", "#FFFFFF", "#000000", "#FF4D00"]) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
  });
});
