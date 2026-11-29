import type { Award } from "@/lib/achievements";
import { Badge, Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { AchievementBadge } from "./AchievementBadge";
import { t } from "@/i18n";

const GRID = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

/**
 * One group of a driver's achievements: earned ones, then the rest folded away.
 * Hidden ones only show as a count until earned — the organiser may unfold them.
 */
export function AchievementsCard({
  title,
  empty,
  awards,
  showSecrets,
}: {
  title: string;
  /** Shown when nothing in the group is earned yet */
  empty: string;
  awards: Award[];
  showSecrets: boolean;
}) {
  const earned = awards.filter((a) => a.unlocks.length > 0);
  const locked = awards.filter((a) => a.unlocks.length === 0 && !a.achievement.hidden);
  const secret = awards.filter((a) => a.unlocks.length === 0 && a.achievement.hidden);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <Badge tone="bar">
          {earned.length}/{awards.length}
        </Badge>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        {earned.length > 0 ? (
          <ul className={GRID}>
            {earned.map((award) => (
              <AchievementBadge key={award.achievement.id} award={award} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-fg-muted">{empty}</p>
        )}
        {(locked.length > 0 || secret.length > 0) && (
          <details className="group">
            <summary className="cursor-pointer text-sm font-semibold text-fg-muted hover:text-primary">
              {t.drivers.lockedAchievements(locked.length + secret.length)}
            </summary>
            {locked.length > 0 && (
              <ul className={`mt-3 ${GRID}`}>
                {locked.map((award) => (
                  <AchievementBadge key={award.achievement.id} award={award} />
                ))}
              </ul>
            )}
            {secret.length > 0 &&
              (showSecrets ? (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-fg-subtle italic hover:text-primary">
                    {t.drivers.hiddenAchievements(secret.length)}
                  </summary>
                  <ul className={`mt-3 ${GRID}`}>
                    {secret.map((award) => (
                      <AchievementBadge key={award.achievement.id} award={award} />
                    ))}
                  </ul>
                </details>
              ) : (
                <p className="mt-3 text-sm text-fg-subtle italic">{t.drivers.hiddenAchievements(secret.length)}</p>
              ))}
          </details>
        )}
      </CardBody>
    </Card>
  );
}
