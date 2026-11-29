/**
 * Prizes and achievements, derived from finished races — nothing is stored.
 * Pure functions, unit-tested in achievements.test.ts.
 */

import { t } from "@/i18n";
import { oracleTable, podiumOf, scorePicks } from "./predictions";
import { positionsGained } from "./scoring";
import { computeStandings } from "./standings";
import type { RaceRef, StatsRace } from "./stats";

export type AchievementTier = "gold" | "silver" | "bronze" | "special" | "common";

export type AchievementId =
  | "champion"
  | "runner-up"
  | "third"
  | "first-race"
  | "first-podium"
  | "first-win"
  | "from-the-back"
  | "comeback"
  | "pole-to-win"
  | "make-way"
  | "unnamed"
  | "last-gasp"
  | "spun-podium"
  | "slipstream-king"
  | "driver-of-the-day"
  | "perfect-call"
  | "oracle"
  | "hat-trick"
  | "podium-streak"
  | "globetrotter"
  | "ironman"
  | "veteran"
  | "legend"
  | "spin"
  | "spin-master"
  | "fear-of-success"
  | "eternal-second"
  | "one-two-three"
  | "overtaker"
  | "longest-move"
  | "total-domination"
  | "hare"
  | "season-dotd"
  | "favourite"
  | "snail"
  | "nemesis"
  | "back-of-the-line"
  | "civil-servant";

export type AchievementDefinition = {
  id: AchievementId;
  name: string;
  description: string;
  tier: AchievementTier;
  /** Season trophies are shown apart from the badges */
  trophy?: boolean;
  /** Can be earned more than once */
  repeatable?: boolean;
  /** Secret: not listed until the driver earns it */
  hidden?: boolean;
  /** Handed out when a season finishes, not in a race */
  season?: boolean;
};

export const COMEBACK_PLACES = 4;
export const HAT_TRICK_WINS = 3;
export const PODIUM_STREAK = 3;
/** "Abran paso": won gaining more than this many places */
export const MAKE_WAY_PLACES = 4;
export const ETERNAL_SECOND = 3;
export const GLOBETROTTER_TRACKS = 3;
export const VETERAN_STARTS = 10;
export const LEGEND_STARTS = 25;
/** "Desde el fondo" needs a real grid behind you */
const FROM_THE_BACK_MIN_FIELD = 3;
/** "Incansable" only counts seasons with a few races */
const IRONMAN_MIN_RACES = 3;
/** "Miedo al éxito" and "El Funcionario" need a real season behind them, not one cameo */
const MIN_SEASON_STARTS = 3;

const text = t.achievements.list;

/** Every achievement, in display order: grouped by theme (the groups are not shown). */
export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Season trophies
  { id: "champion", ...text["champion"], tier: "gold", trophy: true, repeatable: true },
  { id: "runner-up", ...text["runner-up"], tier: "silver", trophy: true, repeatable: true },
  { id: "third", ...text["third"], tier: "bronze", trophy: true, repeatable: true },
  // Career milestones
  { id: "first-race", ...text["first-race"], tier: "common" },
  { id: "first-podium", ...text["first-podium"], tier: "common" },
  { id: "first-win", ...text["first-win"], tier: "common" },
  { id: "veteran", ...text["veteran"], description: text["veteran"].description(VETERAN_STARTS), tier: "common", hidden: true },
  { id: "legend", ...text["legend"], description: text["legend"].description(LEGEND_STARTS), tier: "special", hidden: true },
  // Ways to win
  { id: "pole-to-win", ...text["pole-to-win"], tier: "special", repeatable: true },
  { id: "last-gasp", ...text["last-gasp"], tier: "special", repeatable: true },
  { id: "comeback", ...text["comeback"], description: text["comeback"].description(COMEBACK_PLACES), tier: "special", repeatable: true },
  { id: "make-way", ...text["make-way"], description: text["make-way"].description(MAKE_WAY_PLACES), tier: "special", repeatable: true },
  { id: "from-the-back", ...text["from-the-back"], tier: "special", repeatable: true, hidden: true },
  { id: "unnamed", ...text["unnamed"], tier: "special", repeatable: true },
  { id: "hat-trick", ...text["hat-trick"], description: text["hat-trick"].description(HAT_TRICK_WINS), tier: "special", repeatable: true },
  { id: "globetrotter", ...text["globetrotter"], description: text["globetrotter"].description(GLOBETROTTER_TRACKS), tier: "special" },
  // The podium
  { id: "podium-streak", ...text["podium-streak"], description: text["podium-streak"].description(PODIUM_STREAK), tier: "special", repeatable: true },
  { id: "one-two-three", ...text["one-two-three"], tier: "special" },
  { id: "eternal-second", ...text["eternal-second"], description: text["eternal-second"].description(ETERNAL_SECOND), tier: "common" },
  { id: "spun-podium", ...text["spun-podium"], tier: "special", repeatable: true },
  // Mishaps
  { id: "spin", ...text["spin"], tier: "common" },
  // Off the track
  { id: "driver-of-the-day", ...text["driver-of-the-day"], tier: "special", repeatable: true },
  { id: "perfect-call", ...text["perfect-call"], tier: "special", repeatable: true },
  // Season: the title fight
  { id: "total-domination", ...text["total-domination"], tier: "special", repeatable: true, season: true },
  { id: "hare", ...text["hare"], tier: "special", repeatable: true, season: true },
  // Season: on track
  { id: "overtaker", ...text["overtaker"], tier: "special", repeatable: true, season: true },
  { id: "longest-move", ...text["longest-move"], tier: "special", repeatable: true, season: true },
  { id: "slipstream-king", ...text["slipstream-king"], tier: "special", repeatable: true, season: true },
  { id: "nemesis", ...text["nemesis"], tier: "special", repeatable: true, season: true },
  // Season: pace and steadiness
  { id: "ironman", ...text["ironman"], tier: "special", repeatable: true, season: true },
  { id: "civil-servant", ...text["civil-servant"], tier: "special", repeatable: true, season: true },
  { id: "snail", ...text["snail"], tier: "common", repeatable: true, season: true },
  // Season: misfortunes
  { id: "spin-master", ...text["spin-master"], tier: "special", repeatable: true, season: true },
  { id: "back-of-the-line", ...text["back-of-the-line"], tier: "common", repeatable: true, hidden: true, season: true },
  { id: "fear-of-success", ...text["fear-of-success"], tier: "common", repeatable: true, hidden: true, season: true },
  // Season: off the track
  { id: "season-dotd", ...text["season-dotd"], tier: "special", repeatable: true, season: true },
  { id: "favourite", ...text["favourite"], tier: "special", repeatable: true, season: true },
  { id: "oracle", ...text["oracle"], tier: "special", repeatable: true, season: true },
];

export const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

/** One time a driver earned an achievement. */
export type Unlock = {
  achievementId: AchievementId;
  userId: string;
  date: Date;
  /** The race it happened in (race achievements) */
  race?: RaceRef;
  /** The season it was earned in (trophies, Incansable) */
  season?: { id: string; name: string };
};

export type SeasonInfo = { id: string; name: string; finished: boolean };

const raceRef = (race: StatsRace): RaceRef => ({
  id: race.id,
  round: race.round,
  seasonName: race.season.name,
  trackName: race.track.name,
});

/** Every unlock, oldest first. `races` are finished races of any season. */
export function computeUnlocks(races: StatsRace[], seasons: SeasonInfo[]): Unlock[] {
  const ordered = [...races].sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const unlocks: Unlock[] = [];

  // --- Race by race, per driver
  type Career = {
    starts: number;
    wins: number;
    podiums: number;
    seconds: number;
    spins: number;
    winStreak: number;
    podiumStreak: number;
    winTracks: Set<string>;
    podiumPlaces: Set<number>;
  };
  const careers = new Map<string, Career>();

  for (const race of ordered) {
    const add = (achievementId: AchievementId, userId: string) =>
      unlocks.push({ achievementId, userId, date: race.scheduledAt, race: raceRef(race) });
    const lastGridSlot = Math.max(0, ...race.results.map((r) => r.startPosition ?? 0));
    // Everyone the predictors put on their podiums
    const predicted = new Set((race.predictions ?? []).flatMap((p) => p.picks));

    for (const result of race.results) {
      const c =
        careers.get(result.userId) ??
        {
          starts: 0,
          wins: 0,
          podiums: 0,
          seconds: 0,
          spins: 0,
          winStreak: 0,
          podiumStreak: 0,
          winTracks: new Set<string>(),
          podiumPlaces: new Set<number>(),
        };
      careers.set(result.userId, c);
      const { userId, position, startPosition } = result;

      c.starts += 1;
      if (c.starts === 1) add("first-race", userId);
      if (c.starts === VETERAN_STARTS) add("veteran", userId);
      if (c.starts === LEGEND_STARTS) add("legend", userId);

      if (result.spins > 0) {
        if (c.spins === 0) add("spin", userId);
        c.spins += result.spins;
      }

      const won = position === 1;
      c.winStreak = won ? c.winStreak + 1 : 0;
      if (won) {
        c.wins += 1;
        if (c.wins === 1) add("first-win", userId);
        if (c.winStreak === HAT_TRICK_WINS) add("hat-trick", userId);
        if (startPosition === 1) add("pole-to-win", userId);
        // Log-based wins only count when the log agrees with the official result
        if (race.highlights?.winner === userId && race.highlights.lastGasp) add("last-gasp", userId);
        if (startPosition != null && startPosition === lastGridSlot && lastGridSlot >= FROM_THE_BACK_MIN_FIELD) {
          add("from-the-back", userId);
        }
        const before = c.winTracks.size;
        c.winTracks.add(race.track.id);
        if (before < GLOBETROTTER_TRACKS && c.winTracks.size === GLOBETROTTER_TRACKS) add("globetrotter", userId);
        const gainedToWin = positionsGained(startPosition, position);
        if (gainedToWin != null && gainedToWin > MAKE_WAY_PLACES) add("make-way", userId);
        // Won with no predictor daring to name them
        if (race.predictions?.length && !predicted.has(userId)) add("unnamed", userId);
      }

      if (position === 2) {
        c.seconds += 1;
        if (c.seconds === ETERNAL_SECOND) add("eternal-second", userId);
      }

      const podium = position <= 3;
      c.podiumStreak = podium ? c.podiumStreak + 1 : 0;
      if (podium) {
        c.podiums += 1;
        if (c.podiums === 1) add("first-podium", userId);
        if (c.podiumStreak === PODIUM_STREAK) add("podium-streak", userId);
        if (result.spins > 0) add("spun-podium", userId);
        const placesBefore = c.podiumPlaces.size;
        c.podiumPlaces.add(position);
        if (placesBefore < 3 && c.podiumPlaces.size === 3) add("one-two-three", userId);
      }

      if (race.driverOfTheDay?.includes(userId)) add("driver-of-the-day", userId);

      const gained = positionsGained(startPosition, position);
      if (gained != null && gained >= COMEBACK_PLACES) add("comeback", userId);
    }

    // Predictors need not have raced
    const podium = podiumOf(race.results);
    for (const { userId, picks } of race.predictions ?? []) {
      if (scorePicks(picks, podium).perfect) add("perfect-call", userId);
    }
  }

  // --- Finished seasons: final top three and full attendance
  const trophies: AchievementId[] = ["champion", "runner-up", "third"];
  for (const season of seasons.filter((s) => s.finished)) {
    const seasonRaces = ordered.filter((race) => race.season.id === season.id);
    if (seasonRaces.length === 0) continue;
    const date = seasonRaces[seasonRaces.length - 1].scheduledAt;
    const ref = { id: season.id, name: season.name };

    const standings = computeStandings(seasonRaces);
    const champions = new Set(standings.filter((row) => row.rank === 1).map((row) => row.userId));
    const award = (achievementId: AchievementId, userIds: string[]) => {
      for (const userId of userIds) unlocks.push({ achievementId, userId, date, season: ref });
    };

    for (const row of standings) {
      if (row.rank <= 3) unlocks.push({ achievementId: trophies[row.rank - 1], userId: row.userId, date, season: ref });
      if (seasonRaces.length >= IRONMAN_MIN_RACES && row.starts === seasonRaces.length) {
        unlocks.push({ achievementId: "ironman", userId: row.userId, date, season: ref });
      }
      if (row.starts >= MIN_SEASON_STARTS && row.podiums === 0) {
        unlocks.push({ achievementId: "fear-of-success", userId: row.userId, date, season: ref });
      }
    }

    // Best predictor of the season; ties share it
    for (const row of oracleTable(seasonRaces.map((race) => ({ results: race.results, predictions: race.predictions ?? [] })))) {
      if (row.rank === 1 && row.points > 0) unlocks.push({ achievementId: "oracle", userId: row.userId, date, season: ref });
    }

    // Season records (ties share them unless said otherwise); log-based ones only count logged races
    const fromLogs = (key: "slipstreams" | "overtakes" | "roundsLed") =>
      tally(seasonRaces.map((race) => race.highlights?.[key] ?? {}), (a, b) => a + b);
    award("slipstream-king", best(fromLogs("slipstreams")));
    award("overtaker", best(fromLogs("overtakes")));
    award("longest-move", best(tally(seasonRaces.map((race) => race.highlights?.bestMove ?? {}), Math.max)));
    award("spin-master", best(tally(seasonRaces.map((race) => counts(race.results.map((r) => [r.userId, r.spins]))), (a, b) => a + b)));

    // Most rounds in the lead: crowned or not
    const leaders = best(fromLogs("roundsLed"));
    award("total-domination", leaders.filter((id) => champions.has(id)));
    award("hare", leaders.filter((id) => !champions.has(id)));

    // Driver of the Day most often: only an outright winner
    const dotd = best(tally(seasonRaces.map((race) => counts((race.driverOfTheDay ?? []).map((id) => [id, 1]))), (a, b) => a + b));
    if (dotd.length === 1) award("season-dotd", dotd);

    // Picked most often in the predictions, any step of the podium
    const picks = (race: StatsRace) => (race.predictions ?? []).flatMap((p) => p.picks).map((id): [string, number] => [id, 1]);
    award("favourite", best(tally(seasonRaces.map((race) => counts(picks(race))), (a, b) => a + b)));

    // Slowest on average, spaces per round over the logged races
    const sum = (key: "spacesMoved" | "roundsRaced") =>
      tally(seasonRaces.map((race) => race.highlights?.[key] ?? {}), (a, b) => a + b);
    const [spaces, rounds] = [sum("spacesMoved"), sum("roundsRaced")];
    const pace = new Map([...rounds].filter(([, n]) => n > 0).map(([id, n]) => [id, (spaces.get(id) ?? 0) / n]));
    award("snail", fewest(pace));

    // The pair that swapped places most often; both drivers get it
    const swaps = tally(
      seasonRaces.map((race) => counts((race.highlights?.duels ?? []).map((d) => [[d.a, d.b].sort().join(" "), d.swaps]))),
      (a, b) => a + b,
    );
    award("nemesis", [...new Set(best(swaps).flatMap((pair) => pair.split(" ")))]);

    // Most last places
    const lastOf = (race: StatsRace) => Math.max(...race.results.map((r) => r.position));
    const lasts = (race: StatsRace) => race.results.filter((r) => r.position === lastOf(race)).map((r): [string, number] => [r.userId, 1]);
    award("back-of-the-line", best(tally(seasonRaces.map((race) => counts(lasts(race))), (a, b) => a + b)));

    // Steadiest finishing position: smallest spread over a real season
    const finishes = new Map<string, number[]>();
    for (const race of seasonRaces) {
      for (const r of race.results) finishes.set(r.userId, [...(finishes.get(r.userId) ?? []), r.position]);
    }
    award("civil-servant", fewest(new Map([...finishes].filter(([, list]) => list.length >= MIN_SEASON_STARTS).map(([id, list]) => [id, spread(list)]))));
  }

  return unlocks.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Adds up [userId, n] pairs. */
function counts(pairs: [string, number][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, n] of pairs) out[id] = (out[id] ?? 0) + n;
  return out;
}

/** Merges per-race records into one per driver. */
function tally(records: Record<string, number>[], merge: (a: number, b: number) => number) {
  const total = new Map<string, number>();
  for (const record of records) {
    for (const [id, n] of Object.entries(record)) total.set(id, total.has(id) ? merge(total.get(id)!, n) : n);
  }
  return total;
}

/** Everyone sharing the highest value; nobody if it is zero. */
function best(values: Map<string, number>) {
  const top = Math.max(0, ...values.values());
  return top > 0 ? [...values].filter(([, n]) => n === top).map(([id]) => id) : [];
}

/** Everyone sharing the lowest value. */
function fewest(values: Map<string, number>) {
  if (values.size === 0) return [];
  const low = Math.min(...values.values());
  // Averages are floats: compare with a little slack
  return [...values].filter(([, n]) => n - low < 1e-9).map(([id]) => id);
}

/** Standard deviation. */
function spread(values: number[]) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
}

export type Award = {
  achievement: AchievementDefinition;
  /** Oldest first */
  unlocks: Unlock[];
};

/** A driver's achievements in catalog order: earned ones with their unlocks, the rest with none. */
export function awardsFor(userId: string, unlocks: Unlock[]): Award[] {
  const mine = unlocks.filter((u) => u.userId === userId);
  return ACHIEVEMENTS.map((achievement) => ({
    achievement,
    unlocks: mine.filter((u) => u.achievementId === achievement.id),
  }));
}

/** Season podiums (finished seasons), newest season first. */
export function seasonPodiums(unlocks: Unlock[]) {
  const bySeason = new Map<string, { season: { id: string; name: string }; date: Date; places: Record<1 | 2 | 3, string[]> }>();
  const place = { champion: 1, "runner-up": 2, third: 3 } as const;
  for (const unlock of unlocks) {
    if (!unlock.season || !(unlock.achievementId in place)) continue;
    const entry =
      bySeason.get(unlock.season.id) ?? { season: unlock.season, date: unlock.date, places: { 1: [], 2: [], 3: [] } };
    entry.places[place[unlock.achievementId as keyof typeof place]].push(unlock.userId);
    bySeason.set(unlock.season.id, entry);
  }
  return [...bySeason.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
}
