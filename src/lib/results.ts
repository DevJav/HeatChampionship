import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { logResultsPublished, unlogResultsPublished } from "./log-activity";
import type { ResultRow } from "./results-rules";
import { parsePointsTable, scoreRace } from "./scoring";

/** Results database operations. Points are stored on each result when saved. */

type Tx = Prisma.TransactionClient;

/**
 * Save a race's results sheet, award points and mark it finished.
 * Rows are updated in place so a correction keeps what drivers wrote themselves
 * (their team radio) and the original finish time (the DOTD voting window).
 */
export async function saveRaceResults(raceId: string, rows: ResultRow[]) {
  await db.$transaction(async (tx) => {
    const race = await tx.race.findUniqueOrThrow({
      where: { id: raceId },
      select: { status: true, finalizedAt: true, season: { select: { pointsTable: true } } },
    });
    const points = scoreRace(rows, parsePointsTable(race.season.pointsTable));

    // Drivers taken off the sheet lose their row
    await tx.raceResult.deleteMany({ where: { raceId, userId: { notIn: rows.map((row) => row.userId) } } });
    for (const row of rows) {
      const sheet = {
        position: row.position,
        spins: row.spins,
        startPosition: row.startPosition,
        carColorId: row.carColorId,
        notes: row.notes,
        points: points.get(row.userId) ?? 0,
      };
      const result = await tx.raceResult.upsert({
        where: { raceId_userId: { raceId, userId: row.userId } },
        create: { raceId, userId: row.userId, ...sheet },
        update: sheet,
        select: { id: true },
      });
      await tx.resultUpgrade.deleteMany({ where: { resultId: result.id } });
      await tx.resultUpgrade.createMany({
        data: row.upgradeIds.map((upgradeId) => ({ resultId: result.id, upgradeId })),
      });
    }
    const finalizedAt = race.status === "FINISHED" && race.finalizedAt ? race.finalizedAt : new Date();
    await tx.race.update({ where: { id: raceId }, data: { status: "FINISHED", finalizedAt } });
    await logResultsPublished(tx, raceId);
  });
}

/** Remove results and reopen the race for editing (back to closed sign-ups). */
export async function clearRaceResults(raceId: string) {
  await db.$transaction(async (tx) => {
    await tx.raceResult.deleteMany({ where: { raceId } });
    await tx.race.update({ where: { id: raceId }, data: { status: "CLOSED", finalizedAt: null, dotdClosedAt: null } });
    await unlogResultsPublished(tx, raceId);
  });
}

/** Re-score every finished race of a season (after its points table changes). */
export async function recomputeSeasonPoints(tx: Tx, seasonId: string) {
  const season = await tx.season.findUniqueOrThrow({ where: { id: seasonId }, select: { pointsTable: true } });
  const table = parsePointsTable(season.pointsTable);
  const results = await tx.raceResult.findMany({
    where: { race: { seasonId, status: "FINISHED" } },
    select: { id: true, userId: true, position: true, points: true },
  });
  for (const result of results) {
    const points = scoreRace([result], table).get(result.userId) ?? 0;
    if (points !== result.points) {
      await tx.raceResult.update({ where: { id: result.id }, data: { points } });
    }
  }
}
