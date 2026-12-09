/** Reverse-grid starting order — pure functions, unit-tested in starting-grid.test.ts. */

export type GridStanding = { userId: string; rank: number; points: number };

export type GridSlot<T> = {
  driver: T;
  /** Championship place before this race; null when the driver has no points row yet */
  standing: GridStanding | null;
};

/**
 * Reverse championship grid: the leader starts last. Drivers who haven't
 * scored in the season yet start at the front, in the order given (sign-up
 * order). `standings` is the table before this race, leader first.
 */
export function reverseGrid<T>(drivers: T[], idOf: (driver: T) => string, standings: GridStanding[]): GridSlot<T>[] {
  const place = new Map(standings.map((row, i) => [row.userId, { row, index: i }]));
  const unranked: GridSlot<T>[] = [];
  const ranked: (GridSlot<T> & { index: number })[] = [];
  for (const driver of drivers) {
    const hit = place.get(idOf(driver));
    if (hit) ranked.push({ driver, standing: hit.row, index: hit.index });
    else unranked.push({ driver, standing: null });
  }
  ranked.sort((a, b) => b.index - a.index);
  return [...unranked, ...ranked.map(({ driver, standing }) => ({ driver, standing }))];
}
