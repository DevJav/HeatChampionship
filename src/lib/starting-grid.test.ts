import { describe, expect, it } from "vitest";
import { reverseGrid } from "./starting-grid";

const standings = [
  { userId: "ana", rank: 1, points: 18 },
  { userId: "lucia", rank: 2, points: 10 },
  { userId: "marco", rank: 3, points: 4 },
];
const order = (ids: string[]) => reverseGrid(ids, (id) => id, standings).map((s) => s.driver);

describe("reverseGrid", () => {
  it("puts the championship leader at the back", () => {
    expect(order(["ana", "marco", "lucia"])).toEqual(["marco", "lucia", "ana"]);
  });

  it("starts drivers without points at the front, in sign-up order", () => {
    expect(order(["ana", "new2", "lucia", "new1"])).toEqual(["new2", "new1", "lucia", "ana"]);
  });

  it("keeps sign-up order when nobody has points yet", () => {
    expect(reverseGrid(["b", "a"], (id) => id, []).map((s) => s.driver)).toEqual(["b", "a"]);
  });

  it("carries each driver's standing", () => {
    expect(reverseGrid(["new", "ana"], (id) => id, standings).map((s) => s.standing?.rank ?? null)).toEqual([null, 1]);
  });
});
