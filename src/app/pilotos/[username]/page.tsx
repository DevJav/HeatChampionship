import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { Award, Flag, Gauge, MapPin, Pencil, Sparkles, Trophy, TrendingUp, Medal } from "lucide-react";
import {
  Badge,
  ButtonLink,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  ChequeredStrip,
  Container,
  Skeleton,
  SpeedStripes,
  StatCard,
} from "@/components/ui";
import { CarColorChip } from "@/components/domain/CarColorChip";
import { AvatarViewer } from "@/components/players/AvatarViewer";
import { FormStrip } from "@/components/players/FormStrip";
import { RaceHistory } from "@/components/players/RaceHistory";
import { AchievementsCard } from "@/components/achievements/AchievementsCard";
import { TrophyChips } from "@/components/achievements/TrophyChips";
import { awardsFor } from "@/lib/achievements";
import { getAchievements } from "@/lib/data/achievements";
import { getCurrentSeason } from "@/lib/data/catalog";
import { getPlayerProfile, toPlayerResults } from "@/lib/data/players";
import { getSeasonStandings } from "@/lib/data/standings";
import { accentTokens } from "@/lib/colors";
import { formatDecimal, formatSigned } from "@/lib/format";
import { summarizePlayer } from "@/lib/player-stats";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { t } from "@/i18n";

export const metadata: Metadata = { title: t.drivers.fallbackTitle };

async function ProfileView({ params }: { params: PageProps<"/pilotos/[username]">["params"] }) {
  const { username } = await params;
  const [player, viewer, season, { unlocks }] = await Promise.all([
    getPlayerProfile(decodeURIComponent(username)),
    getCurrentUser(),
    getCurrentSeason(),
    getAchievements(),
  ]);
  if (!player) notFound();
  const awards = awardsFor(player.id, unlocks);
  const badges = awards.filter((a) => !a.achievement.trophy);
  const raceBadges = badges.filter((a) => !a.achievement.season);
  const seasonBadges = badges.filter((a) => a.achievement.season);
  // The organiser may peek at the hidden ones
  const admin = isAdmin(viewer);

  const summary = summarizePlayer(toPlayerResults(player.results));
  const standings = season ? await getSeasonStandings(season.id) : null;
  const seasonRow = standings?.rows.find((row) => row.userId === player.id);
  const isMe = viewer?.id === player.id;

  // The driver's car color replaces the league red across their profile
  const accent = player.favoriteColor ? (accentTokens(player.favoriteColor.hex) as CSSProperties) : undefined;

  return (
    <div className="flex flex-col gap-8" style={accent} data-accent={accent ? "" : undefined}>
      <section className="relative overflow-hidden border-l-4 border-primary surface-bar clip-chamfer">
        <SpeedStripes className="absolute inset-y-0 right-0 w-1/2 opacity-80" />
        <div className="relative flex flex-col gap-5 px-6 py-8 sm:flex-row sm:items-center sm:px-10">
          <AvatarViewer name={player.name} src={player.image} color={player.favoriteColor?.hex} size="xl" />
          <div className="flex min-w-0 flex-col items-start gap-2">
            <div className="flex flex-wrap gap-2">
              {seasonRow && season && (
                <Badge tone="primary">
                  {t.drivers.seasonRank(t.common.ordinal(seasonRow.rank), season.name)}
                </Badge>
              )}
              <Badge tone="bar">@{player.username}</Badge>
            </div>
            <h1 className="pr-2 text-5xl sm:text-6xl">{player.name}</h1>
            <TrophyChips unlocks={awards.flatMap((a) => a.unlocks)} />
            {player.bio && <p className="max-w-xl text-bar-fg/80">{player.bio}</p>}
            <div className="flex flex-wrap items-center gap-4 text-sm text-bar-fg/80">
              {player.favoriteColor && (
                <span className="flex items-center gap-2">
                  {t.drivers.favoriteCar} <CarColorChip name={player.favoriteColor.name} hex={player.favoriteColor.hex} />
                </span>
              )}
              {summary.starts > 0 && (
                <ButtonLink href={`/pilotos/${player.username}/resumen`} variant="inverse" size="sm">
                  <Sparkles /> {t.wrapped.link}
                </ButtonLink>
              )}
              {isMe && (
                <ButtonLink href="/perfil" variant="inverse" size="sm">
                  <Pencil /> {t.drivers.editProfile}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
        <ChequeredStrip className="relative text-bar-fg/80" />
      </section>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label={t.drivers.races} value={summary.starts} icon={<Flag />} hint={summary.spins ? t.common.spins(summary.spins) : undefined} />
        <StatCard label={t.drivers.wins} value={summary.wins} icon={<Trophy />} />
        <StatCard label={t.drivers.podiums} value={summary.podiums} icon={<Medal />} />
        <StatCard
          label={t.drivers.points}
          value={summary.points}
          icon={<Award />}
          hint={seasonRow && season ? t.drivers.seasonPoints(seasonRow.points, season.name) : undefined}
        />
        <StatCard
          label={t.drivers.averageFinish}
          value={summary.averageFinish != null ? formatDecimal(summary.averageFinish) : "—"}
          icon={<Gauge />}
          hint={summary.bestFinish ? t.drivers.best(t.common.ordinal(summary.bestFinish)) : undefined}
        />
        <StatCard
          label={t.drivers.averageGained}
          value={summary.averageGained != null ? formatSigned(summary.averageGained) : "—"}
          icon={<TrendingUp />}
          hint={t.drivers.averageGainedHint}
        />
      </div>

      <AchievementsCard
        title={t.drivers.raceAchievements}
        empty={t.drivers.noAchievements}
        awards={raceBadges}
        showSecrets={admin}
      />
      <AchievementsCard
        title={t.drivers.seasonAchievements}
        empty={t.drivers.noSeasonAchievements}
        awards={seasonBadges}
        showSecrets={admin}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t.drivers.form}</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-2">
            <FormStrip form={summary.form} />
            <p className="text-xs text-fg-subtle">{t.drivers.formHint}</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t.drivers.bestTrack}</CardTitle>
          </CardHeader>
          <CardBody>
            {summary.bestTrack ? (
              <p className="flex items-center gap-3">
                <MapPin className="size-5 text-primary" />
                <span className="font-display text-2xl font-bold uppercase italic">{summary.bestTrack.trackName}</span>
                <span className="text-sm text-fg-muted">
                  {t.drivers.bestTrackDetail(formatDecimal(summary.bestTrack.averageFinish), t.common.races(summary.bestTrack.starts))}
                </span>
              </p>
            ) : (
              <span className="text-sm text-fg-subtle">{t.drivers.noData}</span>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.drivers.history}</CardTitle>
        </CardHeader>
        <RaceHistory results={player.results} />
      </Card>
    </div>
  );
}

export default function PlayerPage({ params }: PageProps<"/pilotos/[username]">) {
  return (
    <Container>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ProfileView params={params} />
      </Suspense>
    </Container>
  );
}
