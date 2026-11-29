import { describe, expect, it } from "vitest";
import { awardsFor, computeUnlocks, seasonPodiums, type AchievementId } from "./achievements";
import type { StatsRace, StatsResult } from "./stats";

const r = (userId: string, position: number, startPosition: number | null = null, spins = 0): StatsResult => ({
  userId,
  position,
  spins,
  startPosition,
  points: position === 1 ? 9 : position === 2 ? 6 : position === 3 ? 4 : 0,
  carColor: null,
  upgrades: [],
});

let day = 0;
const race = (results: StatsResult[], { track = "italia", season = "s1" } = {}): StatsRace => {
  day += 1;
  return {
    id: `race${day}`,
    round: day,
    scheduledAt: new Date(Date.UTC(2026, 0, day)),
    season: { id: season, name: `Temporada ${season}` },
    track: { id: track, slug: track, name: track },
    results,
  };
};

const ids = (userId: string, races: StatsRace[], seasons = [{ id: "s1", name: "Temporada s1", finished: false }]) =>
  computeUnlocks(races, seasons)
    .filter((u) => u.userId === userId)
    .map((u) => u.achievementId);

describe("computeUnlocks — firsts and milestones", () => {
  it("unlocks debut, first podium and first win once, in order", () => {
    const races = [race([r("ana", 3), r("leo", 1)]), race([r("ana", 1), r("leo", 2)]), race([r("ana", 1), r("leo", 2)])];
    expect(ids("ana", races)).toEqual(["first-race", "first-podium", "first-win", "podium-streak"]);
  });

  it("counts veteran at the tenth start", () => {
    const races = Array.from({ length: 10 }, () => race([r("ana", 4), r("leo", 5)]));
    expect(ids("ana", races)).toEqual(["first-race", "veteran"]);
  });

  it("marks the first spin-out, once", () => {
    const races = [race([r("ana", 4), r("leo", 1)]), race([r("ana", 4, null, 2), r("leo", 1)]), race([r("ana", 4, null, 1), r("leo", 1)])];
    expect(ids("ana", races)).toEqual(["first-race", "spin"]);
    expect(computeUnlocks(races, []).find((u) => u.achievementId === "spin")?.race?.id).toBe(races[1].id);
  });
});

describe("computeUnlocks — race feats", () => {
  it("wins from last on the grid only with three or more on it", () => {
    const winsFromBack = race([r("ana", 1, 4), r("leo", 2, 1), r("eva", 3, 2), r("max", 4, 3)]);
    const tinyGrid = race([r("ana", 1, 2), r("leo", 2, 1)]);
    expect(ids("ana", [winsFromBack])).toContain("from-the-back");
    expect(ids("ana", [tinyGrid])).not.toContain("from-the-back");
  });

  it("rewards comebacks of four places and pole-to-win", () => {
    expect(ids("leo", [race([r("ana", 1, 1), r("leo", 2, 6)])])).toContain("comeback");
    expect(ids("ana", [race([r("ana", 1, 1), r("leo", 2, 6)])])).toContain("pole-to-win");
    expect(ids("leo", [race([r("ana", 1), r("leo", 2, 5)])])).not.toContain("comeback");
  });

  it("awards a hat-trick on the third win in a row, again after the streak resets", () => {
    const win = () => race([r("ana", 1), r("leo", 2)]);
    const lose = () => race([r("ana", 2), r("leo", 1)]);
    const unlocked = ids("ana", [win(), win(), win(), win(), lose(), win(), win(), win()]);
    expect(unlocked.filter((id) => id === "hat-trick")).toHaveLength(2);
  });

  it("puts a driver on the podium streak at the third podium in a row", () => {
    const podium = () => race([r("ana", 3), r("leo", 1)]);
    expect(ids("ana", [podium(), podium()])).not.toContain("podium-streak");
    expect(ids("ana", [podium(), podium(), podium()])).toContain("podium-streak");
  });

  it("makes way only for a win gaining more than four places", () => {
    expect(ids("ana", [race([r("ana", 1, 6), r("leo", 2, 1)])])).toContain("make-way");
    expect(ids("ana", [race([r("ana", 1, 5), r("leo", 2, 1)])])).not.toContain("make-way");
    expect(ids("leo", [race([r("ana", 1, 1), r("leo", 2, 8)])])).not.toContain("make-way");
  });

  it("names the third second place, once", () => {
    const second = () => race([r("ana", 2), r("leo", 1)]);
    const unlocked = ids("ana", [second(), second(), second(), second(), second(), second()]);
    expect(unlocked.filter((id) => id === "eternal-second")).toHaveLength(1);
  });

  it("rolls again once all three podium steps are visited", () => {
    const at = (p: number) => race([r("ana", p), r("leo", p === 1 ? 2 : 1)]);
    expect(ids("ana", [at(1), at(2), at(1)])).not.toContain("one-two-three");
    const races = [at(1), at(2), at(2), at(3), at(3)];
    const unlocked = computeUnlocks(races, []).filter((u) => u.achievementId === "one-two-three" && u.userId === "ana");
    expect(unlocked).toHaveLength(1);
    expect(unlocked[0].race?.id).toBe(races[3].id);
  });

  it("counts winning tracks for the globetrotter", () => {
    const races = ["italia", "francia", "italia", "usa"].map((track) => race([r("ana", 1)], { track }));
    const unlocked = computeUnlocks(races, []).filter((u) => u.achievementId === "globetrotter");
    expect(unlocked).toHaveLength(1);
    expect(unlocked[0].race?.trackName).toBe("usa");
  });
});

describe("computeUnlocks — seasons", () => {
  const seasonRaces = () => [
    race([r("ana", 1), r("leo", 2), r("eva", 3), r("max", 4)]),
    race([r("ana", 2), r("leo", 1), r("eva", 3)]),
    race([r("ana", 1), r("leo", 3), r("eva", 2), r("max", 4)]),
  ];

  it("crowns the top three of finished seasons only", () => {
    const races = seasonRaces();
    const finished = [{ id: "s1", name: "Temporada s1", finished: true }];
    const trophies = (seasons: typeof finished) =>
      computeUnlocks(races, seasons)
        .filter((u) => ["champion", "runner-up", "third"].includes(u.achievementId))
        .map((u) => [u.achievementId, u.userId]);
    expect(trophies(finished)).toEqual([
      ["champion", "ana"],
      ["runner-up", "leo"],
      ["third", "eva"],
    ]);
    expect(trophies([{ ...finished[0], finished: false }])).toEqual([]);
  });

  it("gives Incansable to whoever raced every race of the season", () => {
    const unlocks = computeUnlocks(seasonRaces(), [{ id: "s1", name: "Temporada s1", finished: true }]);
    const ironmen = unlocks.filter((u) => u.achievementId === "ironman").map((u) => u.userId);
    expect(ironmen.sort()).toEqual(["ana", "eva", "leo"]);
  });

  it("hands El Trompetero to the season's most spins, sharing ties", () => {
    const races = [
      race([r("ana", 1, null, 2), r("leo", 2, null, 1), r("eva", 3)], { season: "s3" }),
      race([r("ana", 1), r("leo", 2, null, 1), r("eva", 3)], { season: "s3" }),
    ];
    const spinners = computeUnlocks(races, [{ id: "s3", name: "s3", finished: true }])
      .filter((u) => u.achievementId === "spin-master")
      .map((u) => u.userId);
    expect(spinners.sort()).toEqual(["ana", "leo"]);
  });

  it("finds fear of success in a full season with no podium", () => {
    const races = Array.from({ length: 3 }, () =>
      race([r("ana", 1), r("leo", 2), r("eva", 3), r("max", 4), r("zoe", 5)], { season: "s4" }),
    );
    races[0].results.pop(); // zoe only raced twice
    const fearful = computeUnlocks(races, [{ id: "s4", name: "s4", finished: true }])
      .filter((u) => u.achievementId === "fear-of-success")
      .map((u) => u.userId);
    expect(fearful).toEqual(["max"]);
  });

  it("lists season podiums newest first", () => {
    const older = [race([r("leo", 1), r("ana", 2)], { season: "s0" }), race([r("leo", 1), r("ana", 2)], { season: "s0" })];
    const unlocks = computeUnlocks([...older, ...seasonRaces()], [
      { id: "s0", name: "Temporada s0", finished: true },
      { id: "s1", name: "Temporada s1", finished: true },
    ]);
    expect(seasonPodiums(unlocks).map((p) => [p.season.id, p.places[1]])).toEqual([
      ["s1", ["ana"]],
      ["s0", ["leo"]],
    ]);
  });
});

describe("awardsFor", () => {
  it("keeps the secret ones hidden", () => {
    const hidden = awardsFor("ana", []).filter((a) => a.achievement.hidden).map((a) => a.achievement.id);
    expect(hidden.sort()).toEqual(
      (["back-of-the-line", "fear-of-success", "from-the-back", "legend", "veteran"] as AchievementId[]).sort(),
    );
  });

  it("returns the whole catalog with this driver's unlocks", () => {
    const awards = awardsFor("ana", computeUnlocks([race([r("ana", 1)])], []));
    const earned = awards.filter((a) => a.unlocks.length).map((a) => a.achievement.id);
    expect(earned.sort()).toEqual((["first-race", "first-podium", "first-win"] as AchievementId[]).sort());
    expect(awards.length).toBeGreaterThan(earned.length);
  });
});

describe("computeUnlocks — race log feats", () => {
  const logged = (results: StatsResult[], highlights: StatsRace["highlights"], season = "s1") => ({ ...race(results, { season }), highlights });
  const beats = (winner: string, extra: Partial<NonNullable<StatsRace["highlights"]>> = {}) => ({
    winner,
    wireToWire: false,
    lastGasp: false,
    slipstreams: {},
    overtakes: {},
    bestMove: {},
    roundsLed: {},
    spacesMoved: {},
    roundsRaced: {},
    duels: [],
    ...extra,
  });

  it("awards last gasp to the winner on the log", () => {
    expect(ids("leo", [logged([r("leo", 1), r("ana", 2)], beats("leo", { lastGasp: true }))])).toContain("last-gasp");
  });

  it("ignores the log when it disagrees with the official result", () => {
    expect(ids("leo", [logged([r("ana", 1), r("leo", 2)], beats("leo", { lastGasp: true }))])).not.toContain("last-gasp");
  });

  it("never awards the retired wire to wire", () => {
    const unlocked = ids("ana", [logged([r("ana", 1), r("leo", 2)], beats("ana", { wireToWire: true }))]) as string[];
    expect(unlocked).not.toContain("wire-to-wire");
  });

  it("rewards a podium after a spin, logged or not", () => {
    expect(ids("leo", [race([r("ana", 1), r("leo", 3, null, 1)])])).toContain("spun-podium");
    expect(ids("eva", [race([r("ana", 1), r("eva", 4, null, 1)])])).not.toContain("spun-podium");
  });

  it("crowns the season's slipstream king, sharing ties", () => {
    const races = [
      logged([r("ana", 1), r("leo", 2), r("eva", 3)], beats("ana", { slipstreams: { ana: 2, leo: 1 } }), "s9"),
      logged([r("ana", 1), r("leo", 2), r("eva", 3)], beats("ana", { slipstreams: { leo: 1, eva: 1 } }), "s9"),
    ];
    const kings = computeUnlocks(races, [{ id: "s9", name: "s9", finished: true }])
      .filter((u) => u.achievementId === "slipstream-king")
      .map((u) => u.userId);
    expect(kings.sort()).toEqual(["ana", "leo"]);
  });
});

describe("computeUnlocks — season records", () => {
  const season = [{ id: "s5", name: "s5", finished: true }];
  const log = (extra: Partial<NonNullable<StatsRace["highlights"]>>) => ({
    winner: null,
    wireToWire: false,
    lastGasp: false,
    slipstreams: {},
    overtakes: {},
    bestMove: {},
    roundsLed: {},
    spacesMoved: {},
    roundsRaced: {},
    duels: [],
    ...extra,
  });
  const of = (id: AchievementId, races: StatsRace[]) =>
    computeUnlocks(races, season)
      .filter((u) => u.achievementId === id)
      .map((u) => u.userId)
      .sort();
  // ana wins the title in both races
  const races = (a: Partial<NonNullable<StatsRace["highlights"]>>, b: Partial<NonNullable<StatsRace["highlights"]>>) => [
    { ...race([r("ana", 1), r("leo", 2), r("eva", 3)], { season: "s5" }), highlights: log(a) },
    { ...race([r("ana", 1), r("leo", 2), r("eva", 3)], { season: "s5" }), highlights: log(b) },
  ];

  it("adds up overtakes but keeps the single longest move", () => {
    const rs = races({ overtakes: { leo: 3, eva: 2 }, bestMove: { leo: 12, eva: 9 } }, { overtakes: { eva: 2 }, bestMove: { eva: 14 } });
    expect(of("overtaker", rs)).toEqual(["eva"]);
    expect(of("longest-move", rs)).toEqual(["eva"]);
  });

  it("splits the round leader into total domination or hare", () => {
    expect(of("total-domination", races({ roundsLed: { ana: 5, leo: 2 } }, {}))).toEqual(["ana"]);
    expect(of("hare", races({ roundsLed: { ana: 5, leo: 2 } }, {}))).toEqual([]);
    expect(of("hare", races({ roundsLed: { ana: 2, leo: 4 } }, { roundsLed: { leo: 1 } }))).toEqual(["leo"]);
    expect(of("total-domination", races({ roundsLed: { ana: 2, leo: 4 } }, {}))).toEqual([]);
  });

  it("gives the season Driver of the Day only to an outright winner", () => {
    const [a, b] = races({}, {});
    expect(of("season-dotd", [{ ...a, driverOfTheDay: ["leo"] }, { ...b, driverOfTheDay: ["leo", "eva"] }])).toEqual(["leo"]);
    expect(of("season-dotd", [{ ...a, driverOfTheDay: ["leo"] }, { ...b, driverOfTheDay: ["eva"] }])).toEqual([]);
  });

  it("finds the favourite of the predictions", () => {
    const [a, b] = races({}, {});
    const p = (userId: string, picks: string[]) => ({ userId, picks: picks as [string, string, string] });
    const rs = [
      { ...a, predictions: [p("zoe", ["ana", "leo", "eva"]), p("max", ["leo", "ana", "zoe"])] },
      { ...b, predictions: [p("zoe", ["leo", "eva", "max"])] },
    ];
    expect(of("favourite", rs)).toEqual(["leo"]);
  });

  it("finds the snail by spaces per round over the season", () => {
    // leo: 30 spaces in 5 rounds = 6; eva: 35 in 5 = 7; ana: 40 in 4 = 10
    const rs = races(
      { spacesMoved: { ana: 20, leo: 18, eva: 14 }, roundsRaced: { ana: 2, leo: 3, eva: 2 } },
      { spacesMoved: { ana: 20, leo: 12, eva: 21 }, roundsRaced: { ana: 2, leo: 2, eva: 3 } },
    );
    expect(of("snail", rs)).toEqual(["leo"]);
  });

  it("names both drivers of the season's nemesis pair", () => {
    const rs = races(
      { duels: [{ a: "leo", b: "eva", swaps: 2, close: 0 }, { a: "ana", b: "leo", swaps: 2, close: 3 }] },
      { duels: [{ a: "eva", b: "leo", swaps: 1, close: 0 }] },
    );
    expect(of("nemesis", rs)).toEqual(["eva", "leo"]);
  });

  it("counts last places for the back of the line", () => {
    const rs = [
      race([r("ana", 1), r("leo", 2), r("eva", 3)], { season: "s5" }),
      race([r("ana", 1), r("eva", 2), r("leo", 3)], { season: "s5" }),
      race([r("ana", 1), r("leo", 2), r("max", 3), r("eva", 4)], { season: "s5" }),
    ];
    // eva last twice, leo once
    expect(of("back-of-the-line", rs)).toEqual(["eva"]);
  });

  it("picks the steadiest finisher with enough starts as the civil servant", () => {
    const rs = [
      race([r("ana", 1), r("leo", 2), r("eva", 3), r("max", 4)], { season: "s5" }),
      race([r("ana", 3), r("leo", 2), r("eva", 1), r("max", 4)], { season: "s5" }),
      race([r("ana", 1), r("leo", 3), r("eva", 2)], { season: "s5" }),
    ];
    // max finished 4th twice, but only raced two
    expect(of("civil-servant", rs)).toEqual(["leo"]);
  });
});

describe("computeUnlocks — Driver of the Day", () => {
  it("awards every winner of a closed vote", () => {
    const voted = { ...race([r("ana", 1), r("leo", 2), r("eva", 3)]), driverOfTheDay: ["leo", "eva"] };
    expect(ids("leo", [voted])).toContain("driver-of-the-day");
    expect(ids("eva", [voted])).toContain("driver-of-the-day");
    expect(ids("ana", [voted])).not.toContain("driver-of-the-day");
  });
});

describe("computeUnlocks — predictions", () => {
  it("rewards an exact podium call and the season's best predictor", () => {
    const results = [r("ana", 1), r("leo", 2), r("eva", 3)];
    const races = [
      { ...race(results, { season: "s7" }), predictions: [{ userId: "zoe", picks: ["ana", "leo", "eva"] as [string, string, string] }, { userId: "max", picks: ["leo", "ana", "eva"] as [string, string, string] }] },
    ];
    const unlocks = computeUnlocks(races, [{ id: "s7", name: "s7", finished: true }]);
    const of = (id: string) => unlocks.filter((u) => u.achievementId === id).map((u) => u.userId);
    expect(of("perfect-call")).toEqual(["zoe"]);
    expect(of("oracle")).toEqual(["zoe"]);
  });

  it("fears the winner nobody predicted", () => {
    const picks = (...p: string[]) => p as [string, string, string];
    const results = [r("ana", 1), r("leo", 2), r("eva", 3), r("max", 4)];
    const unnamed = { ...race(results), predictions: [{ userId: "zoe", picks: picks("leo", "eva", "max") }] };
    const named = { ...race(results), predictions: [{ userId: "zoe", picks: picks("leo", "eva", "ana") }] };
    const nobodyBet = race(results);
    expect(ids("ana", [unnamed])).toContain("unnamed");
    expect(ids("ana", [named])).not.toContain("unnamed");
    expect(ids("ana", [nobodyBet])).not.toContain("unnamed");
  });
});
