import { describe, expect, it } from "vitest";
import { buildShape, FLOATS_PER_POINT, SHAPES } from "@/lib/particle-shapes";

describe("particle shapes", () => {
  it.each(SHAPES)("%s stays in frame with valid colors", (shape) => {
    const count = 3000;
    const data = buildShape(shape, count);
    expect(data).toHaveLength(count * FLOATS_PER_POINT);
    for (let i = 0; i < data.length; i += FLOATS_PER_POINT) {
      const [x, y, z, color, glow] = data.subarray(i, i + FLOATS_PER_POINT);
      expect(Math.max(...[x, y, z].map(Math.abs))).toBeLessThan(1.25);
      expect([0, 1, 2, 3]).toContain(color);
      expect(glow).toBeGreaterThan(0);
    }
  });

  it("draws the same shape every time", () => {
    expect(buildShape("globe", 200)).toEqual(buildShape("globe", 200));
  });
});
