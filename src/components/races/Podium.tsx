import { cn } from "@/lib/cn";
import type { RaceResultDetail } from "@/lib/data/results";
import { Avatar } from "@/components/ui";
import { t } from "@/i18n";

type Place = 1 | 2 | 3;

// Winner in the middle, raised and a little wider
const ORDER: Place[] = [2, 1, 3];

const MEDAL: Record<Place, { border: string; text: string; ink: string; band: string; engrave: string }> = {
  1: {
    border: "border-gold",
    text: "text-gold",
    ink: "text-[#2a1f00]",
    band: "bg-[linear-gradient(180deg,#f7e08a_0%,var(--gold)_45%,#a67c0e_100%)]",
    engrave: "[text-shadow:0_1px_0_rgb(255_255_255/0.45)]",
  },
  2: {
    border: "border-silver",
    text: "text-silver",
    ink: "text-[#16181b]",
    band: "bg-[linear-gradient(180deg,#f1f2f4_0%,var(--silver)_50%,#6b7280_100%)]",
    engrave: "[text-shadow:0_1px_0_rgb(255_255_255/0.55)]",
  },
  3: {
    border: "border-bronze",
    text: "text-bronze",
    ink: "text-white",
    band: "bg-[linear-gradient(180deg,#e2a877_0%,var(--bronze)_50%,#7a4620_100%)]",
    engrave: "[text-shadow:0_1px_1px_rgb(0_0_0/0.45)]",
  },
};

/**
 * The place on a brushed-metal band. The number alone is centred; its ordinal
 * suffix (º, or st/nd/rd) hangs off to the right so it doesn't push it aside.
 */
function PlaceBand({ place }: { place: Place }) {
  const medal = MEDAL[place];
  const suffix = t.common.ordinal(place).slice(String(place).length);
  return (
    <div
      className={cn("flex justify-center py-1 shadow-[inset_0_-1px_0_rgb(0_0_0/0.25)] @md:py-1.5", medal.band, medal.ink, medal.engrave)}
    >
      <span
        className={cn(
          "relative font-display leading-none font-bold tabular-nums",
          place === 1 ? "text-2xl @md:text-4xl" : "text-xl @md:text-3xl",
        )}
      >
        {place}
        {/* Spanish º drawn as a small underlined "o": the font's º looks like a degree sign */}
        <span
          className={cn(
            "absolute top-[0.08em] left-full ml-[0.04em] text-[0.45em]",
            suffix === "º" && "underline decoration-[0.08em] underline-offset-[0.12em]",
          )}
        >
          {suffix === "º" ? "o" : suffix}
        </span>
      </span>
    </div>
  );
}

/**
 * Top three as trading cards: profile photo, a medal band on top and the name
 * underneath, winner in the middle. Sizes follow its own width (container
 * queries), so it fits a narrow card as well as a full page.
 */
export function Podium({ results }: { results: RaceResultDetail[] }) {
  const byPlace = new Map(results.map((r) => [r.position, r]));

  return (
    <div className="@container">
      <ol className="mx-auto grid max-w-3xl grid-cols-[1fr_1.15fr_1fr] items-end gap-2 @md:gap-3">
        {ORDER.map((place) => {
          const result = byPlace.get(place);
          if (!result) return <li key={place} />;
          const medal = MEDAL[place];
          const winner = place === 1;
          return (
            <li
              key={place}
              aria-label={`${t.common.ordinal(place)} · ${result.user.name}`}
              className={cn(
                "flex min-w-0 flex-col overflow-hidden clip-chamfer border-2",
                medal.border,
                winner && "@md:-translate-y-4",
              )}
            >
              <PlaceBand place={place} />
              <Avatar
                name={result.user.name}
                src={result.user.image}
                color={result.carColor?.hex ?? result.user.favoriteColor?.hex}
                className="aspect-square size-auto w-full rounded-none"
              />
              <div className="flex min-w-0 flex-col gap-0.5 surface-bar px-2 py-1.5 @md:px-3 @md:py-2">
                <span
                  data-driver={result.user.username ?? undefined}
                  className={cn(
                    "pr-[0.14em] font-display font-bold uppercase italic [overflow-wrap:break-word] hyphens-auto",
                    winner ? "text-sm @md:text-lg" : "text-xs @md:text-base",
                    // Always two lines tall (longer names are cut): a name that wraps mustn't make
                    // its card taller, or 3rd could stand higher than 2nd
                    "line-clamp-2 min-h-[2.5em] leading-tight",
                  )}
                >
                  {result.user.name}
                </span>
                <span className={cn("font-display text-xs font-bold italic tabular-nums @md:text-sm", medal.text)}>
                  {result.points} pts
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
