import { describe, expect, it } from "vitest";
import en from "@/dictionaries/en.json";
import pt from "@/dictionaries/pt.json";
import {
  CHOICES,
  estimateHours,
  notesFor,
  stepsFor,
  validateText,
} from "@/lib/diagnostic";

describe("diagnostic", () => {
  it("asks about budget overrun only for construction", () => {
    expect(stepsFor({ sector: "construction" })).toContain("overrun");
    expect(stepsFor({ sector: "retail" })).not.toContain("overrun");
  });

  it("skips operation questions for product ideas", () => {
    const steps = stepsFor({ problem: "idea", sector: "construction" });
    for (const step of ["overrun", "people", "hours", "tried"])
      expect(steps).not.toContain(step);
  });

  it("estimates hours only from the answers", () => {
    expect(estimateHours({ people: "two_three", hours: "three_five" })).toEqual(
      { min: 26, max: 65 },
    );
    expect(estimateHours({ people: "seven_plus", hours: "one_two" })).toEqual({
      min: 30,
      max: null,
    });
    expect(estimateHours({ people: "one", hours: "unknown" })).toBeNull();
  });

  it("warns about abandoned systems and small gains", () => {
    expect(
      notesFor({ tried: "abandoned", people: "one", hours: "one_two" }),
    ).toEqual(["abandoned", "small"]);
  });

  it("validates contact fields", () => {
    expect(validateText("email", "x@")).toEqual({ error: "email" });
    expect(validateText("phone", "")).toEqual({ value: "" });
    expect(validateText("phone", "123")).toEqual({ error: "phone" });
    expect(validateText("name", " Ana ")).toEqual({ value: "Ana" });
  });

  it.each([
    ["pt", pt],
    ["en", en],
  ])("has a label for every option in %s", (_, dictionary) => {
    for (const [step, options] of Object.entries(CHOICES)) {
      const text = dictionary.chat.steps[step as keyof typeof CHOICES];
      expect(Object.keys(text.options)).toEqual([...options]);
    }
  });

  it("keeps both dictionaries with the same keys", () => {
    const keys = (value: unknown, path = ""): string[] =>
      typeof value === "object" && value !== null
        ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`))
        : [path];
    expect(keys(en)).toEqual(keys(pt));
  });
});
