import { Clock, Users } from "lucide-react";
import type { Entrant } from "@/lib/data/races";
import { formatShortDate } from "@/lib/format";
import { reverseGrid, type GridStanding } from "@/lib/starting-grid";
import { EmptyState } from "@/components/ui";
import { DriverName } from "@/components/domain/DriverName";
import { PositionBadge } from "@/components/domain/PositionBadge";
import { t } from "@/i18n";

type EntryListProps = {
  entrants: Entrant[];
  maxPlayers: number;
  /** Rendered at the end of each row (e.g. admin remove button) */
  rowAction?: (entrant: Entrant) => React.ReactNode;
  /**
   * Championship table going into the race: confirmed drivers are then listed
   * in reverse-grid order with their points. Sign-up order without it.
   */
  standings?: GridStanding[];
};

/** Confirmed drivers as a numbered grid, then the waitlist. */
export function EntryList({ entrants, maxPlayers, rowAction, standings }: EntryListProps) {
  const signedUp = entrants.filter((e) => e.status === "CONFIRMED");
  const confirmed = standings ? reverseGrid(signedUp, (e) => e.user.id, standings) : signedUp.map((driver) => ({ driver, standing: undefined }));
  const waitlist = entrants.filter((e) => e.status === "WAITLIST");

  if (entrants.length === 0) {
    return <EmptyState icon={<Users />} title={t.races.entries.empty} className="py-8" />;
  }

  return (
    // Two columns only when the card itself is wide (it also sits in narrow admin columns)
    <div className="@container flex flex-col gap-6">
      <ol className="grid gap-2 @lg:grid-cols-2">
        {Array.from({ length: maxPlayers }, (_, i) => {
          const { driver: entrant, standing } = confirmed[i] ?? {};
          return (
            <li key={entrant?.id ?? `empty-${i}`} className="flex items-center gap-3 bg-surface-2 py-1.5 pr-2 pl-1.5">
              <PositionBadge position={i + 1} size="sm" neutral />
              {entrant ? (
                <>
                  <DriverName
                    name={entrant.user.name}
                    username={entrant.user.username}
                    color={entrant.user.favoriteColor?.hex}
                    className="flex-1"
                  />
                  {standing && (
                    <span className="shrink-0 font-display text-sm font-bold tabular-nums text-fg-muted">
                      {standing.points} <span className="font-normal">{t.common.pts}</span>
                    </span>
                  )}
                  {rowAction?.(entrant)}
                </>
              ) : (
                <span className="flex-1 text-sm text-fg-subtle italic">{t.races.entries.openSeat}</span>
              )}
            </li>
          );
        })}
      </ol>

      {waitlist.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="flex items-center gap-2 text-lg">
            <Clock className="size-4" /> {t.races.entries.waitlist}
          </h4>
          <ol className="flex flex-col gap-1">
            {waitlist.map((entrant, i) => (
              <li key={entrant.id} className="flex items-center gap-3 bg-surface-2/60 py-1.5 pr-2 pl-3">
                <span className="w-8 text-center font-display font-bold text-fg-subtle italic italic-center tabular-nums">{t.common.ordinal(i + 1)}</span>
                <DriverName
                    name={entrant.user.name}
                    username={entrant.user.username}
                    color={entrant.user.favoriteColor?.hex}
                    className="flex-1"
                  />
                <span className="text-xs text-fg-subtle">{t.races.entries.since(formatShortDate(entrant.queuedAt))}</span>
                {rowAction?.(entrant)}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
