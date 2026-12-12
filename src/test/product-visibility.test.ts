import { describe, expect, it } from "vitest";
import { isProductVisible } from "@/lib/data";

describe("product storefront visibility", () => {
  it("shows products with their switch on", () => {
    expect(isProductVisible({ visible: true })).toBe(true);
  });
  it("hides products with their switch off", () => {
    expect(isProductVisible({ visible: false })).toBe(false);
  });
  it("keeps existing products visible until switched off", () => {
    expect(isProductVisible({})).toBe(true);
  });
});