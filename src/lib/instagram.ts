/** Instagram templates: formats, kinds and the URL that renders each image — pure, unit-tested in instagram.test.ts. */

export const IG_FORMATS = {
  /** Feed post, 4:5 */
  post: { width: 1080, height: 1350 },
  /** Story, 9:16. Instagram covers about 250px at the top and bottom with its own UI. */
  historia: { width: 1080, height: 1920 },
} as const;

export type IgFormat = keyof typeof IG_FORMATS;

export const IG_TEMPLATES = ["proxima", "resultados", "clasificacion", "piloto", "anuncio"] as const;

export type IgTemplate = (typeof IG_TEMPLATES)[number];

/** Slides per template: results come as a carousel (podium, then the full table). */
export const IG_SLIDES: Record<IgTemplate, number> = {
  proxima: 1,
  resultados: 2,
  clasificacion: 1,
  piloto: 1,
  anuncio: 1,
};

/** Looks for the driver intro: photo filling the image, a trading card, or the driver's colour with a polaroid. */
export const IG_DESIGNS = ["foto", "cromo", "color"] as const;

export type IgDesign = (typeof IG_DESIGNS)[number];

export type IgParams = {
  plantilla: IgTemplate;
  formato: IgFormat;
  /** Race id (next race, results, standings after that race) */
  carrera?: string;
  /** Driver's username (driver intro) */
  piloto?: string;
  /** Results: the podium's background — a race photo's id, "bandera" for the flag, or an uploaded image's stored path; empty picks the race's first photo */
  fondo?: string;
  /** Driver intro: which look */
  diseno: IgDesign;
  /** Driver intro: leave the numbers (races, wins…) out, just name, photo and bio */
  sinresultados: boolean;
  /** 0-based slide of a carousel */
  diapo: number;
  /** Announcement */
  etiqueta?: string;
  titulo?: string;
  texto?: string;
};

const MAX_TEXT = 400;

function text(value: string | null, max = MAX_TEXT) {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

/** Read the image's settings from a query string; unknown values fall back to defaults. */
export function parseIgParams(query: URLSearchParams): IgParams {
  const plantilla = (IG_TEMPLATES as readonly string[]).includes(query.get("plantilla") ?? "")
    ? (query.get("plantilla") as IgTemplate)
    : "proxima";
  const formato = query.get("formato") === "historia" ? "historia" : "post";
  const slide = Number.parseInt(query.get("diapo") ?? "0", 10);
  return {
    plantilla,
    formato,
    carrera: text(query.get("carrera"), 64),
    piloto: text(query.get("piloto"), 64),
    fondo: text(query.get("fondo"), 80),
    diseno: (IG_DESIGNS as readonly string[]).includes(query.get("diseno") ?? "") ? (query.get("diseno") as IgDesign) : "foto",
    sinresultados: query.get("sinresultados") === "1",
    diapo: Number.isFinite(slide) ? Math.min(Math.max(slide, 0), IG_SLIDES[plantilla] - 1) : 0,
    etiqueta: text(query.get("etiqueta"), 40),
    titulo: text(query.get("titulo"), 120),
    texto: text(query.get("texto")),
  };
}

/** `fondo` value for the track's flag instead of a photo. */
export const FLAG_BACKGROUND = "bandera";

/** Whether `fondo` is an image uploaded from the Instagram panel ("instagram/<uuid>.webp"), as opposed to a race photo. */
export function isCustomBackground(fondo: string | undefined): fondo is string {
  return !!fondo && /^instagram\/[0-9a-f-]{36}\.webp$/.test(fondo);
}

/** Path of the image route for these settings; `download` makes the browser save it. */
export function igImageUrl(params: Partial<IgParams> & Pick<IgParams, "plantilla">, { download = false } = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value == null || value === "" || value === false) continue;
    if ((key === "diapo" && value === 0) || (key === "formato" && value === "post") || (key === "diseno" && value === "foto")) continue;
    query.set(key, value === true ? "1" : String(value));
  }
  if (download) query.set("descargar", "1");
  return `/admin/instagram/imagen?${query}`;
}

/** File name for a download: "heat-resultados-francia-2.png" */
export function igFileName(params: IgParams, subject?: string) {
  const slug = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const parts = ["heat", params.plantilla, subject && slug(subject), params.diseno !== "foto" && params.plantilla === "piloto" ? params.diseno : null, params.formato === "historia" ? "historia" : null];
  if (IG_SLIDES[params.plantilla] > 1) parts.push(String(params.diapo + 1));
  return `${parts.filter(Boolean).join("-")}.png`;
}

/** Shorten text to `max` characters at a word boundary, with an ellipsis. */
export function clip(value: string, max: number) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
