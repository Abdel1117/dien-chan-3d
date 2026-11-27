import { describe, expect, it } from "vitest";
import { reflection, storedSide, suggestCote } from "./cote";
import type { SurfaceHit } from "@/three/types";

const at = (x: number): SurfaceHit => ({ position: [x, 0.1, 0.3], normal: [x > 0 ? 0.5 : -0.5, 0, 0.8] });

describe("suggestCote", () => {
  it("calls a click on the midline central", () => {
    expect(suggestCote(0.001, "les_deux")).toBe("central");
    expect(suggestCote(-0.004, "droite")).toBe("central");
  });

  it("leaves the midline for both sides, and keeps a one-sided choice", () => {
    expect(suggestCote(0.1, "central")).toBe("les_deux");
    expect(suggestCote(-0.1, "droite")).toBe("droite");
    expect(suggestCote(0.1, "gauche")).toBe("gauche");
  });
});

describe("storedSide", () => {
  it("stores a point on both sides on the person's left", () => {
    expect(storedSide(at(-0.1), "les_deux")).toEqual({ position: [0.1, 0.1, 0.3], normal: [0.5, 0, 0.8] });
    expect(storedSide(at(0.1), "les_deux")).toEqual(at(0.1));
  });

  it("moves a one-sided point to its side", () => {
    expect(storedSide(at(0.1), "droite").position[0]).toBe(-0.1);
    expect(storedSide(at(-0.1), "gauche").position[0]).toBe(0.1);
    expect(storedSide(at(-0.1), "droite")).toEqual(at(-0.1));
  });

  it("leaves a midline point where it is", () => {
    expect(storedSide(at(-0.002), "central")).toEqual(at(-0.002));
  });
});

describe("reflection", () => {
  it("mirrors only points on both sides", () => {
    expect(reflection([0.1, 0.2, 0.3], [0.5, 0, 0.8], "les_deux")).toEqual({
      position: [-0.1, 0.2, 0.3],
      normal: [-0.5, 0, 0.8],
    });
    expect(reflection([0.1, 0.2, 0.3], [0.5, 0, 0.8], "gauche")).toBeNull();
    expect(reflection([0, 0.2, 0.3], [0, 0, 1], "central")).toBeNull();
  });
});
