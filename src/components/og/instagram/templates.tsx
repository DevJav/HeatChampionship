import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { flagDataUri, OgTag, RED } from "@/components/og/OgFrame";
import { getLastFinishedRace, getNextRace, getRace, type RaceDetail } from "@/lib/data/races";
import { getRacePhotos, getRaceResults } from "@/lib/data/results";
import { getSeasonStandings } from "@/lib/data/standings";
import { getPlayerProfile, toPlayerResults } from "@/lib/data/players";
import { largeAvatar } from "@/lib/avatars";
import { needsOutline, readableTextOn } from "@/lib/colors";
import { dateParts, formatRaceDate } from "@/lib/format";
import { clip, type IgFormat, type IgParams } from "@/lib/instagram";
import { summarizePlayer } from "@/lib/player-stats";
import { resolveUpload } from "@/lib/uploads";
import { t } from "@/i18n";
import { type Backdrop, IgFrame, igLayout } from "./IgFrame";

// The Instagram templates (Satori: inline styles, every multi-child <div> needs display: flex).

const PODIUM = ["#d4a017", "#b8bcc4", "#b06a2c"];
const GREY = "#9ca3af";
const MUTED = "rgba(255,255,255,0.78)";
const TITLE = { display: "flex", fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", color: "#fff", lineHeight: 0.95 } as const;

const text = t.instagram.image;

/** Font size for a headline: smaller as the text gets longer. */
function fit(value: string, steps: [maxLength: number, size: number][], smallest: number) {
  return steps.find(([max]) => value.length <= max)?.[1] ?? smallest;
}

/** A stored upload as a JPEG data URI cropped to w×h (Satori can't read WebP). */
async function uploadDataUri(storedPath: string | null | undefined, width: number, height: number) {
  const absolute = storedPath && resolveUpload(storedPath);
  if (!absolute) return null;
  try {
    const jpeg = await sharp(await readFile(absolute)).resize(width, height, { fit: "cover", position: "attention" }).jpeg({ quality: 86 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** A driver's photo, from the large version when there is one. */
async function avatarDataUri(image: string | null | undefined, width: number, height: number) {
  if (!image?.startsWith("/media/")) return null;
  const stored = image.slice("/media/".length);
  return (await uploadDataUri(largeAvatar(stored), width, height)) ?? (await uploadDataUri(stored, width, height));
}

/** The helmet outline from the site's Avatar, as an SVG data URI in `ink`. */
function helmetSvg(ink: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
<path d="M35 78V83Q35 88 27 90Q10 94 4 108M65 78V83Q65 88 73 90Q90 94 96 108"/>
<path d="M14 40Q50 56 86 40L85.5 58Q50 74 14.5 58Z" fill="${ink}" fill-opacity="0.25" stroke="none"/>
<path d="M14 40Q50 56 86 40M14.5 58Q50 74 85.5 58"/>
<path d="M14 52C14 22 30 6 50 6C70 6 86 22 86 52L85 70Q84 78 76 78H24Q16 78 15 70Z"/>
</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** The site's default avatar, a helmet, drawn in the text colour on the driver's colour. */
function Helmet({ name, color, size }: { name: string; color: string | null; size: number }) {
  const background = color ?? "#2c2d32";
  const ink = color ? readableTextOn(color) : "#fff";
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size, background, alignItems: "center", justifyContent: "center", ...(color && needsOutline(color) && { border: "2px solid rgba(0,0,0,0.25)" }) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
      <img src={helmetSvg(ink)} width={size} height={size} alt="" />
      <div style={{ display: "flex", position: "absolute", top: size * 0.08, left: 0, right: 0, justifyContent: "center", fontSize: size * 0.34, fontWeight: 700, fontStyle: "italic", color: ink }}>
        {name.trim().charAt(0).toUpperCase()}
      </div>
    </div>
  );
}

/** Photo (a data URI from avatarDataUri) or helmet, square, with the driver's colour along the bottom. */
function DriverPicture({ name, photo, color, size }: { name: string; photo: string | null; color: string | null; size: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: size }}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
        <img src={photo} width={size} height={size} style={{ objectFit: "cover" }} alt="" />
      ) : (
        <Helmet name={name} color={color} size={size} />
      )}
      <div style={{ display: "flex", height: Math.round(size * 0.05), background: color ?? GREY }} />
    </div>
  );
}

/** The driver's colour as a slanted stripe, outlined so dark colours still show. */
function ColorStripe({ color, height }: { color: string | null; height: number }) {
  return <div style={{ display: "flex", width: Math.round(height * 0.26), height, background: color ?? GREY, border: "1px solid rgba(255,255,255,0.45)", transform: "skewX(-12deg)" }} />;
}

/** Place in a slanted box: gold, silver and bronze for the podium. */
function Place({ place, size }: { place: number; size: number }) {
  const podium = PODIUM[place - 1];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: Math.round(size * 1.15), height: size, background: podium ?? "rgba(255,255,255,0.1)", color: podium && place < 3 ? "#111" : "#fff", fontSize: Math.round(size * 0.62), fontWeight: 700, fontStyle: "italic", transform: "skewX(-12deg)" }}>
      {place}
    </div>
  );
}

function Tags({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>{children}</div>;
}

/** Small uppercase line over a headline. */
function Kicker({ children, color = MUTED }: { children: React.ReactNode; color?: string }) {
  return <div style={{ ...TITLE, fontSize: 44, color, lineHeight: 1 }}>{children}</div>;
}

function backdrop(kind: Backdrop["kind"], src: string | null): Backdrop | null {
  return src ? { kind, src } : null;
}

/** One row of a results or standings table. */
function TableRow({ place, name, color, right, sub, height }: { place: number; name: string; color: string | null; right: string; sub?: React.ReactNode; height: number }) {
  const font = Math.min(44, Math.round(height * 0.52));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, height, padding: "0 22px 0 12px", background: place % 2 ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)" }}>
      <Place place={place} size={Math.round(height * 0.7)} />
      <ColorStripe color={color} height={Math.round(height * 0.6)} />
      <div style={{ display: "flex", flexGrow: 1, alignItems: "baseline", gap: 18, overflow: "hidden" }}>
        <div style={{ ...TITLE, fontSize: font, lineHeight: 1 }}>{clip(name, 22)}</div>
        {sub}
      </div>
      <div style={{ ...TITLE, fontSize: font, lineHeight: 1 }}>{right}</div>
    </div>
  );
}

/** Height for each of `rows` rows in the space left on the image. */
function rowHeight(format: IgFormat, rows: number, reserved: number) {
  const { height, padding } = igLayout(format);
  const free = height - padding.top - padding.bottom - 80 /* brand */ - reserved;
  return Math.max(48, Math.min(96, Math.floor(free / Math.max(rows, 1)) - 6));
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export type IgImage = {
  element: React.ReactElement;
  /** Names the downloaded file */
  subject?: string;
};

async function pickRace(id: string | undefined, fallback: () => Promise<{ id: string } | null>): Promise<RaceDetail | null> {
  const raceId = id ?? (await fallback())?.id;
  return raceId ? getRace(raceId) : null;
}

async function nextRace({ formato, carrera }: IgParams): Promise<IgImage | null> {
  const race = await pickRace(carrera, getNextRace);
  if (!race) return null;
  const { story, contentWidth } = igLayout(formato);
  const grid = race.registrations.filter((r) => r.status === "CONFIRMED");
  const date = dateParts(race.scheduledAt);
  const chipHeight = story ? 80 : 68;

  return {
    subject: race.track.name,
    element: (
      <IgFrame format={formato} backdrop={backdrop("flag", flagDataUri(race.track.countryCode))}>
        <Tags>
          <OgTag size={34}>{t.common.round(race.round)}</OgTag>
          <OgTag size={34} background="#000">{race.season.name}</OgTag>
        </Tags>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Kicker>{text.nextRace}</Kicker>
          <div style={{ ...TITLE, fontSize: fit(race.track.name, [[8, 168], [12, 136], [18, 104]], 84), maxWidth: contentWidth }}>{race.track.name}</div>
        </div>
        {race.dateTbd ? (
          <div style={{ display: "flex", fontSize: 44, color: MUTED }}>{formatRaceDate(race)}</div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            {/* Calendar-style block, like the race cards on the site */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 168, background: "#fff", color: "#111" }}>
              <div style={{ display: "flex", justifyContent: "center", width: "100%", background: RED, color: "#fff", fontSize: 30, fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", padding: "4px 0" }}>{date.month}</div>
              <div style={{ display: "flex", fontSize: 96, fontWeight: 700, fontStyle: "italic", lineHeight: 1.05 }}>{date.day}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ ...TITLE, fontSize: 58 }}>{date.weekday}</div>
              <div style={{ display: "flex", fontSize: 58, fontWeight: 700, fontStyle: "italic", color: "#fff" }}>{date.time}</div>
              {race.location && <div style={{ display: "flex", fontSize: 34, color: MUTED }}>{clip(race.location, 40)}</div>}
            </div>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex" }}>
            <OgTag size={30} background="#15803d">{grid.length ? text.grid(grid.length, race.maxPlayers) : text.emptyGrid}</OgTag>
          </div>
          {grid.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, maxWidth: contentWidth }}>
              {grid.map(({ user }) => (
                <div key={user.id} style={{ display: "flex", alignItems: "center", gap: 14, height: chipHeight, padding: "0 22px 0 12px", background: "rgba(0,0,0,0.55)" }}>
                  <ColorStripe color={user.favoriteColor?.hex ?? null} height={Math.round(chipHeight * 0.62)} />
                  <div style={{ ...TITLE, fontSize: Math.round(chipHeight * 0.55), lineHeight: 1 }}>{clip(user.name, 20)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </IgFrame>
    ),
  };
}

async function results(params: IgParams): Promise<IgImage | null> {
  const { formato, carrera, diapo } = params;
  const race = await pickRace(carrera, getLastFinishedRace);
  if (!race) return null;
  const rows = await getRaceResults(race.id);
  if (!rows.length) return null;
  const { story, contentWidth } = igLayout(formato);
  const color = (r: (typeof rows)[number]) => r.carColor?.hex ?? r.user.favoriteColor?.hex ?? null;
  const header = (
    <Tags>
      <OgTag size={34}>{t.common.round(race.round)}</OgTag>
      <OgTag size={34} background="#000">{race.track.name}</OgTag>
    </Tags>
  );

  if (diapo === 1) {
    const height = rowHeight(formato, rows.length, 260);
    return {
      subject: race.track.name,
      element: (
        <IgFrame format={formato}>
          {header}
          <div style={{ ...TITLE, fontSize: 96 }}>{text.raceClassification}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {rows.map((r) => (
              <TableRow
                key={r.id}
                place={r.position}
                name={r.user.name}
                color={color(r)}
                right={text.points(r.points)}
                height={height}
                sub={r.spins > 0 ? <div style={{ display: "flex", fontSize: Math.round(height * 0.34), color: MUTED }}>{text.spins(r.spins)}</div> : undefined}
              />
            ))}
          </div>
        </IgFrame>
      ),
    };
  }

  const [winner, ...rest] = rows;
  const photo = (await getRacePhotos(race.id))[0];
  const { width, height } = igLayout(formato);
  const picture = story ? 300 : 240;
  const winnerPhoto = await avatarDataUri(winner.user.image, picture, picture);
  return {
    subject: race.track.name,
    element: (
      <IgFrame format={formato} backdrop={backdrop("photo", await uploadDataUri(photo?.path, width, Math.round(height * 0.72))) ?? backdrop("flag", flagDataUri(race.track.countryCode))}>
        {header}
        <Kicker>{text.results}</Kicker>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 36 }}>
          <DriverPicture name={winner.user.name} photo={winnerPhoto} color={color(winner)} size={picture} />
          <div style={{ display: "flex", flexDirection: "column", gap: 18, flexShrink: 1 }}>
            <div style={{ display: "flex" }}>
              <Place place={1} size={84} />
            </div>
            <div style={{ ...TITLE, fontSize: fit(winner.user.name, [[10, 104], [16, 84]], 66), maxWidth: contentWidth - picture - 36 }}>{winner.user.name}</div>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, fontStyle: "italic", color: PODIUM[0] }}>{text.points(winner.points)}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rest.slice(0, 2).map((r) => (
            <TableRow key={r.id} place={r.position} name={r.user.name} color={color(r)} right={text.points(r.points)} height={84} />
          ))}
        </div>
        {!story && rows.length > 3 && (
          <div style={{ display: "flex", justifyContent: "flex-end", fontSize: 30, fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", color: MUTED }}>{`${text.swipe} ›`}</div>
        )}
      </IgFrame>
    ),
  };
}

async function standings({ formato, carrera }: IgParams): Promise<IgImage | null> {
  const race = await pickRace(carrera, getLastFinishedRace);
  if (!race) return null;
  const table = await getSeasonStandings(race.seasonId, { throughRound: race.round });
  const last = table.races.at(-1);
  if (!table.rows.length || !last) return null;
  const height = rowHeight(formato, table.rows.length, 300);

  return {
    subject: race.season.name,
    element: (
      <IgFrame format={formato}>
        <Tags>
          <OgTag size={34}>{race.season.name}</OgTag>
          <OgTag size={34} background="#000">{text.afterRace(last.round, last.track.name)}</OgTag>
        </Tags>
        <div style={{ ...TITLE, fontSize: 120 }}>{text.standings}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {table.rows.map((row) => {
            const driver = table.drivers.get(row.userId);
            const move = row.movement;
            return (
              <TableRow
                key={row.userId}
                place={row.rank}
                name={driver?.name ?? "?"}
                color={driver?.favoriteColor?.hex ?? null}
                right={text.points(row.points)}
                height={height}
                sub={
                  move ? (
                    <div style={{ display: "flex", fontSize: Math.round(height * 0.36), fontWeight: 700, color: move > 0 ? "#22c55e" : "#ef4444" }}>
                      {move > 0 ? `▲${move}` : `▼${-move}`}
                    </div>
                  ) : undefined
                }
              />
            );
          })}
        </div>
      </IgFrame>
    ),
  };
}

async function driverIntro({ formato, piloto }: IgParams): Promise<IgImage | null> {
  const driver = piloto ? await getPlayerProfile(piloto) : null;
  if (!driver) return null;
  const { width, height, story, contentWidth } = igLayout(formato);
  const color = driver.favoriteColor?.hex ?? null;
  const photo = await avatarDataUri(driver.image, width, Math.round(height * 0.72));
  const summary = summarizePlayer(toPlayerResults(driver.results));
  const stats: [string, number][] = [
    [text.starts, summary.starts],
    [text.victories, summary.wins],
    [text.podiums, summary.podiums],
    [text.pointsLabel, summary.points],
  ];

  return {
    subject: driver.username ?? driver.name,
    element: (
      <IgFrame format={formato} backdrop={backdrop("photo", photo)}>
        {!photo && (
          <div style={{ display: "flex" }}>
            <Helmet name={driver.name} color={color} size={story ? 460 : 340} />
          </div>
        )}
        <Tags>
          <OgTag size={34}>{text.driver}</OgTag>
          {summary.starts === 0 && <OgTag size={34} background="#d4a017" color="#2a1f00">{text.debut}</OgTag>}
        </Tags>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <ColorStripe color={color} height={120} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ ...TITLE, fontSize: fit(driver.name, [[10, 120], [16, 96]], 76), maxWidth: contentWidth - 60, textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>{driver.name}</div>
            {driver.username && <div style={{ display: "flex", fontSize: 40, fontWeight: 700, fontStyle: "italic", color: MUTED }}>@{driver.username}</div>}
          </div>
        </div>
        {driver.bio && (
          <div style={{ display: "flex", fontSize: 36, lineHeight: 1.3, color: MUTED, maxWidth: contentWidth, borderLeft: `6px solid ${RED}`, paddingLeft: 24 }}>
            {`«${clip(driver.bio.replace(/\s+/g, " "), story ? 240 : 170)}»`}
          </div>
        )}
        {summary.starts > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 12 }}>
              {stats.map(([label, value]) => (
                <div key={label} style={{ display: "flex", flexDirection: "column", flexGrow: 1, flexBasis: 0, padding: "14px 20px", background: "rgba(0,0,0,0.55)", borderTop: `5px solid ${RED}` }}>
                  <div style={{ display: "flex", fontSize: 72, fontWeight: 700, fontStyle: "italic", lineHeight: 1 }}>{value}</div>
                  <div style={{ display: "flex", fontSize: 26, fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", color: MUTED }}>{label}</div>
                </div>
              ))}
            </div>
            {summary.bestTrack && <div style={{ display: "flex", fontSize: 32, color: MUTED }}>{text.bestTrack(summary.bestTrack.trackName)}</div>}
          </div>
        )}
      </IgFrame>
    ),
  };
}

async function announcement({ formato, carrera, etiqueta, titulo, texto }: IgParams): Promise<IgImage> {
  const race = carrera ? await getRace(carrera) : null;
  const { contentWidth } = igLayout(formato);
  const headline = titulo ?? text.announcement;
  return {
    subject: headline,
    element: (
      <IgFrame format={formato} backdrop={backdrop("flag", flagDataUri(race?.track.countryCode))}>
        <Tags>
          <OgTag size={34}>{etiqueta ?? text.announcement}</OgTag>
          {race && <OgTag size={34} background="#000">{`${t.common.round(race.round)} · ${race.track.name}`}</OgTag>}
        </Tags>
        <div style={{ ...TITLE, fontSize: fit(headline, [[12, 150], [24, 120], [44, 96], [70, 80]], 64), maxWidth: contentWidth, lineHeight: 1 }}>{headline}</div>
        {texto && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: contentWidth }}>
            {texto.split(/\n+/).map((paragraph, i) => (
              <div key={i} style={{ display: "flex", fontSize: texto.length > 200 ? 36 : 44, lineHeight: 1.3, color: MUTED }}>
                {paragraph}
              </div>
            ))}
          </div>
        )}
      </IgFrame>
    ),
  };
}

/** The image for these settings, or null when there's no data for it (no race yet, unknown driver…). */
export function renderIgImage(params: IgParams): Promise<IgImage | null> {
  switch (params.plantilla) {
    case "proxima":
      return nextRace(params);
    case "resultados":
      return results(params);
    case "clasificacion":
      return standings(params);
    case "piloto":
      return driverIntro(params);
    case "anuncio":
      return announcement(params);
  }
}
