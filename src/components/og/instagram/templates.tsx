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
import { clip, FLAG_BACKGROUND, isCustomBackground, type IgFormat, type IgParams } from "@/lib/instagram";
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

/** Brushed-metal band behind the place number, like the site's podium: light at the top, darker at the bottom. */
const MEDAL_BAND = [
  "linear-gradient(180deg, #f7e08a 0%, #d4a017 45%, #a67c0e 100%)",
  "linear-gradient(180deg, #f1f2f4 0%, #9ca3af 50%, #6b7280 100%)",
  "linear-gradient(180deg, #e2a877 0%, #b0703c 50%, #7a4620 100%)",
];
const MEDAL_EDGE = ["#d4a017", "#9ca3af", "#b0703c"];
const MEDAL_INK = ["#2a1f00", "#16181b", "#fff"];
const MEDAL_ENGRAVE = ["0 2px 0 rgba(255,255,255,0.45)", "0 2px 0 rgba(255,255,255,0.55)", "0 2px 2px rgba(0,0,0,0.45)"];

/** Card widths for 1st, 2nd and 3rd: the winner's card is a little wider (1.15 : 1 : 1), like on the site. */
const PODIUM_GAP = 22;
function podiumWidths(width: number) {
  const unit = (width - PODIUM_GAP * 2) / 3.15;
  return [Math.floor(unit * 1.15), Math.floor(unit), Math.floor(unit)];
}

type PodiumPlace = { id: string; place: number; name: string; color: string | null; photo: string | null; points: number };

/**
 * The site's podium (src/components/races/Podium.tsx): three trading cards, 2nd,
 * 1st and 3rd, the winner raised. Each has a metal band with the place, the
 * driver's photo and a dark footer with the name and points.
 */
function Podium({ places, width }: { places: PodiumPlace[]; width: number }) {
  const widths = podiumWidths(width);
  // Olympic order: second on the left, winner in the middle, third on the right
  const order = [places[1], places[0], places[2]];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: PODIUM_GAP }}>
      {order.map((p, i) => {
        if (!p) return <div key={`empty-${i}`} style={{ display: "flex", width: widths[i === 1 ? 0 : 1] }} />;
        const index = p.place - 1;
        const column = widths[index];
        const inner = column - 8; // inside the 4px medal border
        const winner = p.place === 1;
        const number = winner ? 84 : 68;
        const suffix = t.common.ordinal(p.place).slice(String(p.place).length);
        const nameBox = Math.ceil((winner ? 44 : 38) * 1.05 * 2);
        return (
          <div
            key={p.id}
            style={{ display: "flex", flexDirection: "column", width: column, border: `4px solid ${MEDAL_EDGE[index]}`, marginBottom: winner ? 36 : 0, boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}
          >
            {/* Only the number is centred; the ordinal mark hangs off its right */}
            <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 12px", background: MEDAL_BAND[index], color: MEDAL_INK[index], textShadow: MEDAL_ENGRAVE[index], borderBottom: "2px solid rgba(0,0,0,0.25)" }}>
              <div style={{ display: "flex", position: "relative", fontSize: number, fontWeight: 700, fontStyle: "normal", lineHeight: 1 }}>
                {p.place}
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    top: number * 0.06,
                    left: "100%",
                    marginLeft: 3,
                    fontSize: Math.round(number * 0.45),
                    ...(suffix === "º" && { borderBottom: `${Math.max(2, Math.round(number * 0.05))}px solid ${MEDAL_INK[index]}`, lineHeight: 0.9 }),
                  }}
                >
                  {/* Spanish º drawn as a small underlined "o", as on the site */}
                  {suffix === "º" ? "o" : suffix}
                </div>
              </div>
            </div>
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
              <img src={p.photo} width={inner} height={inner} style={{ objectFit: "cover" }} alt="" />
            ) : (
              <Helmet name={p.name} color={p.color} size={inner} />
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 18px 16px", background: "linear-gradient(180deg, #2c2d32 0%, #111214 50%, #000 100%)" }}>
              {/* Two lines tall at the largest size whatever the name, so 2nd and 3rd stay the same height */}
              <div style={{ display: "flex", alignItems: "flex-start", flexShrink: 0, height: nameBox, minHeight: nameBox, maxHeight: nameBox, overflow: "hidden" }}>
                <div style={{ ...TITLE, fontSize: fit(p.name, [[10, winner ? 44 : 38], [14, winner ? 38 : 32]], winner ? 32 : 27), lineHeight: 1.05 }}>{clip(p.name, 22)}</div>
              </div>
              <div style={{ display: "flex", fontSize: winner ? 34 : 30, fontWeight: 700, fontStyle: "italic", color: MEDAL_EDGE[index] }}>{text.points(p.points)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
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

/** The podium's background photo: the one picked (a race photo or an uploaded image), else the race's first photo; null for the flag. */
async function podiumBackdrop(raceId: string, fondo: string | undefined, width: number, height: number) {
  if (fondo === FLAG_BACKGROUND) return null;
  if (isCustomBackground(fondo)) return backdrop("photo", await uploadDataUri(fondo, width, height));
  const photos = await getRacePhotos(raceId);
  const picked = photos.find((p) => p.id === fondo) ?? photos[0];
  return backdrop("photo", await uploadDataUri(picked?.path, width, height));
}

async function results(params: IgParams): Promise<IgImage | null> {
  const { formato, carrera, diapo, fondo } = params;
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

  const { width, height } = igLayout(formato);
  const top3 = rows.slice(0, 3);
  const sizes = podiumWidths(contentWidth).map((w) => w - 8);
  const pictures = await Promise.all(top3.map((r, i) => avatarDataUri(r.user.image, sizes[i], sizes[i])));
  return {
    subject: race.track.name,
    element: (
      <IgFrame format={formato} backdrop={(await podiumBackdrop(race.id, fondo, width, Math.round(height * 0.72))) ?? backdrop("flag", flagDataUri(race.track.countryCode))}>
        {header}
        <Kicker>{text.results}</Kicker>
        <Podium
          places={top3.map((r, i) => ({ id: r.id, place: i + 1, name: r.user.name, color: color(r), photo: pictures[i], points: r.points }))}
          width={contentWidth}
        />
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
                    <div style={{ display: "flex", fontSize: Math.round(height * 0.36), fontWeight: 700, fontStyle: "italic", color: move > 0 ? "#22c55e" : "#ef4444" }}>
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

type Stat = [label: string, value: number];

/** Races, wins, podiums and points in boxes with a red top edge. */
function StatBoxes({ stats, size = 72 }: { stats: Stat[]; size?: number }) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {stats.map(([label, value]) => (
        <div key={label} style={{ display: "flex", flexDirection: "column", flexGrow: 1, flexBasis: 0, padding: "14px 20px", background: "rgba(0,0,0,0.55)", borderTop: `5px solid ${RED}` }}>
          <div style={{ display: "flex", fontSize: size, fontWeight: 700, fontStyle: "italic", lineHeight: 1 }}>{value}</div>
          <div style={{ display: "flex", fontSize: Math.round(size * 0.36), fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", color: MUTED }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

/** The bio as a quote with a red rule. */
function Bio({ bio, max, size = 36, width }: { bio: string; max: number; size?: number; width: number }) {
  return (
    <div style={{ display: "flex", fontSize: size, lineHeight: 1.3, color: MUTED, maxWidth: width, borderLeft: `6px solid ${RED}`, paddingLeft: 24 }}>
      {`«${clip(bio.replace(/\s+/g, " "), max)}»`}
    </div>
  );
}

async function driverIntro({ formato, piloto, diseno, sinresultados }: IgParams): Promise<IgImage | null> {
  const driver = piloto ? await getPlayerProfile(piloto) : null;
  if (!driver) return null;
  const { width, height, story, contentWidth } = igLayout(formato);
  const color = driver.favoriteColor?.hex ?? null;
  const summary = summarizePlayer(toPlayerResults(driver.results));
  // "Without results" leaves just the person: photo, name and bio
  const showStats = !sinresultados && summary.starts > 0;
  const stats: Stat[] = [
    [text.starts, summary.starts],
    [text.victories, summary.wins],
    [text.podiums, summary.podiums],
    [text.pointsLabel, summary.points],
  ];
  const tags = (
    <Tags>
      <OgTag size={34}>{text.driver}</OgTag>
      {!sinresultados && summary.starts === 0 && <OgTag size={34} background="#d4a017" color="#2a1f00">{text.debut}</OgTag>}
    </Tags>
  );
  const handle = driver.username && <div style={{ display: "flex", fontSize: 40, fontWeight: 700, fontStyle: "italic", color: MUTED }}>@{driver.username}</div>;
  const bestTrack = showStats && summary.bestTrack && <div style={{ display: "flex", fontSize: 32, color: MUTED }}>{text.bestTrack(summary.bestTrack.trackName)}</div>;
  const subject = driver.username ?? driver.name;

  if (diseno === "cromo") {
    // A trading card: holographic edge, photo on top, name plate, numbers and bio inside the card
    const edge = 12;
    const inner = contentWidth - edge * 2;
    const photoHeight = story ? 720 : showStats || driver.bio ? 470 : 640;
    const photo = await avatarDataUri(driver.image, inner, photoHeight);
    return {
      subject,
      element: (
        <IgFrame format={formato}>
          <div style={{ display: "flex", padding: edge, background: `linear-gradient(135deg, ${color ?? GREY} 0%, #ffffff 45%, ${color ?? GREY} 60%, #d4a017 100%)`, transform: "rotate(-1.5deg)" }}>
            <div style={{ display: "flex", flexDirection: "column", width: inner, background: "#17181b" }}>
              <div style={{ display: "flex", position: "relative", width: inner, height: photoHeight }}>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
                  <img src={photo} width={inner} height={photoHeight} style={{ objectFit: "cover" }} alt="" />
                ) : (
                  <div style={{ display: "flex", width: inner, height: photoHeight, alignItems: "center", justifyContent: "center", background: color ?? "#2c2d32" }}>
                    <Helmet name={driver.name} color={color} size={Math.round(photoHeight * 0.8)} />
                  </div>
                )}
                <div style={{ display: "flex", position: "absolute", top: 22, left: 28 }}>{tags}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 28px", background: color ?? GREY }}>
                <div style={{ ...TITLE, fontSize: fit(driver.name, [[10, 92], [16, 76]], 60), color: color ? readableTextOn(color) : "#fff" }}>{driver.name}</div>
              </div>
              {(showStats || driver.bio || driver.username) && (
                <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "22px 28px 28px" }}>
                  {handle}
                  {showStats && <StatBoxes stats={stats} size={56} />}
                  {driver.bio && <Bio bio={driver.bio} max={story ? 200 : showStats ? 110 : 170} size={32} width={inner - 56} />}
                </div>
              )}
            </div>
          </div>
        </IgFrame>
      ),
    };
  }

  if (diseno === "color") {
    // The driver's colour as a livery band across the image, with the photo pinned on it like a polaroid
    const livery = color ?? RED;
    const size = story ? 560 : showStats && driver.bio ? 400 : 470;
    const photo = await avatarDataUri(driver.image, size, size);
    return {
      subject,
      element: (
        <IgFrame
          format={formato}
          decoration={
            <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width, height, overflow: "hidden" }}>
              <div style={{ display: "flex", position: "absolute", top: Math.round(height * 0.22), left: -200, width: width + 400, height: Math.round(height * 0.24), background: livery, transform: "rotate(-14deg)" }} />
              <div style={{ display: "flex", position: "absolute", top: Math.round(height * 0.5), left: -200, width: width + 400, height: 34, background: livery, opacity: 0.8, transform: "rotate(-14deg)" }} />
              <div style={{ display: "flex", position: "absolute", top: Math.round(height * 0.55), left: -200, width: width + 400, height: 14, background: "#fff", opacity: 0.7, transform: "rotate(-14deg)" }} />
            </div>
          }
        >
          <div style={{ display: "flex", justifyContent: "center", width: contentWidth }}>
            <div style={{ display: "flex", flexDirection: "column", padding: "18px 18px 70px", background: "#f4f1ea", boxShadow: "0 18px 40px rgba(0,0,0,0.55)", transform: "rotate(-4deg)" }}>
              <DriverPicture name={driver.name} photo={photo} color={color} size={size} />
            </div>
          </div>
          {tags}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ ...TITLE, fontSize: fit(driver.name, [[10, 120], [16, 96]], 76), maxWidth: contentWidth }}>{driver.name}</div>
            {handle}
          </div>
          {driver.bio && <Bio bio={driver.bio} max={story ? 220 : showStats ? 110 : 170} width={contentWidth} />}
          {showStats && <StatBoxes stats={stats} size={story ? 72 : 56} />}
        </IgFrame>
      ),
    };
  }

  // "foto": the photo fills the top of the image
  const photo = await avatarDataUri(driver.image, width, Math.round(height * 0.72));
  return {
    subject,
    element: (
      <IgFrame format={formato} backdrop={backdrop("photo", photo)}>
        {!photo && (
          <div style={{ display: "flex" }}>
            <Helmet name={driver.name} color={color} size={story ? 460 : 340} />
          </div>
        )}
        {tags}
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <ColorStripe color={color} height={120} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ ...TITLE, fontSize: fit(driver.name, [[10, 120], [16, 96]], 76), maxWidth: contentWidth - 60, textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>{driver.name}</div>
            {handle}
          </div>
        </div>
        {driver.bio && <Bio bio={driver.bio} max={story ? 240 : 170} width={contentWidth} />}
        {showStats && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <StatBoxes stats={stats} />
            {bestTrack}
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
