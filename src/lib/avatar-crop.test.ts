import { describe, expect, it } from "vitest";
import { cropRegion, parseAvatarCrop } from "./avatar-crop";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

describe("parseAvatarCrop", () => {
  it("reads the crop fields", () => {
    expect(parseAvatarCrop(form({ cropX: "0.25", cropY: "0", cropSize: "0.5" }))).toEqual({ x: 0.25, y: 0, size: 0.5 });
  });

  it("ignores a missing or nonsensical crop", () => {
    expect(parseAvatarCrop(form({}))).toBeNull();
    expect(parseAvatarCrop(form({ cropX: "0", cropY: "0", cropSize: "" }))).toBeNull();
    expect(parseAvatarCrop(form({ cropX: "abc", cropY: "0", cropSize: "1" }))).toBeNull();
    expect(parseAvatarCrop(form({ cropX: "0", cropY: "0", cropSize: "0" }))).toBeNull();
    expect(parseAvatarCrop(form({ cropX: "-0.1", cropY: "0", cropSize: "1" }))).toBeNull();
    expect(parseAvatarCrop(form({ cropX: "0", cropY: "0", cropSize: "2" }))).toBeNull();
  });
});

describe("cropRegion", () => {
  it("turns fractions into a square in pixels", () => {
    // Landscape 2000×1000, zoomed 2×, square starting a quarter of the way in
    expect(cropRegion({ x: 0.25, y: 0.25, size: 0.5 }, 2000, 1000)).toEqual({ left: 500, top: 250, width: 500, height: 500 });
  });

  it("covers the shorter side at no zoom", () => {
    expect(cropRegion({ x: 0, y: 0.2, size: 1 }, 800, 1200)).toEqual({ left: 0, top: 240, width: 800, height: 800 });
  });

  it("stays inside the picture when rounding pushes it out", () => {
    expect(cropRegion({ x: 0.999, y: 0.999, size: 1 }, 1000, 1000)).toEqual({ left: 0, top: 0, width: 1000, height: 1000 });
    expect(cropRegion({ x: 0.9, y: 0, size: 0.5 }, 1000, 500)).toEqual({ left: 750, top: 0, width: 250, height: 250 });
  });
});
