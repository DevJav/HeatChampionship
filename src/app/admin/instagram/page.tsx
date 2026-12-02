import type { Metadata } from "next";
import Link from "next/link";
import { Download, Eye, Flag, Upload } from "lucide-react";
import { uploadInstagramBackground } from "@/actions/instagram";
import { Button, Card, CardBody, Checkbox, EmptyState, Field, Input, Section, Select, Textarea } from "@/components/ui";
import { AdminSuspense } from "@/components/admin/AdminSuspense";
import { DownloadAllButton } from "@/components/admin/DownloadAllButton";
import { buttonVariants } from "@/components/ui/Button";
import { listPlayers } from "@/lib/data/players";
import { getLastFinishedRace, getNextRace, listPublishedRaces } from "@/lib/data/races";
import { getRacePhotos } from "@/lib/data/results";
import { cn } from "@/lib/cn";
import { FLAG_BACKGROUND, IG_DESIGNS, IG_FORMATS, IG_SLIDES, IG_TEMPLATES, igImageUrl, isCustomBackground, parseIgParams, type IgParams, type IgTemplate } from "@/lib/instagram";
import { raceTitle } from "@/lib/races";
import { photoUrls } from "@/lib/uploads";
import { requireInstagram } from "@/lib/session";
import { t } from "@/i18n";

export const metadata: Metadata = { title: t.admin.pageTitle(t.instagram.title) };

const copy = t.instagram;

/** Which races each template can use. */
const RACES_FOR: Partial<Record<IgTemplate, "unfinished" | "finished" | "any">> = {
  proxima: "unfinished",
  resultados: "finished",
  clasificacion: "finished",
  anuncio: "any",
};

/** Every slide to show for these settings: a carousel's slides, or one driver after another. */
function slidesFor(params: IgParams, drivers: string[]): IgParams[] {
  if (params.plantilla === "piloto" && !params.piloto) return drivers.map((piloto) => ({ ...params, piloto }));
  return Array.from({ length: IG_SLIDES[params.plantilla] }, (_, diapo) => ({ ...params, diapo }));
}

async function InstagramPageContent({ searchParams }: { searchParams: PageProps<"/admin/instagram">["searchParams"] }) {
  await requireInstagram("/admin/instagram");
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) if (typeof value === "string") query.set(key, value);
  const params = parseIgParams(query);

  const [races, players, next] = await Promise.all([listPublishedRaces(), listPlayers(), getNextRace()]);
  const raceKind = RACES_FOR[params.plantilla];
  const raceOptions = [...races]
    .reverse()
    .filter((race) => raceKind === "any" || (raceKind === "finished") === (race.status === "FINISHED"));
  // Drivers who have raced, plus the ones signed up for the next race (rookies)
  const signedUp = new Set(next?.registrations.filter((r) => r.status === "CONFIRMED").map((r) => r.user.id));
  const drivers = players.filter((p) => p.username && (p.results.length > 0 || signedUp.has(p.id)));
  const slides = slidesFor(params, drivers.map((d) => d.username!));
  const { width, height } = IG_FORMATS[params.formato];
  const uploadError = query.get("error");

  // Results: the photos of the race shown, to pick the podium's background from
  const resultsRaceId = params.plantilla === "resultados" ? (params.carrera ?? (await getLastFinishedRace())?.id) : undefined;
  const racePhotos = resultsRaceId ? await getRacePhotos(resultsRaceId) : [];
  const background =
    params.fondo && (params.fondo === FLAG_BACKGROUND || isCustomBackground(params.fondo) || racePhotos.some((p) => p.id === params.fondo))
      ? params.fondo
      : (racePhotos[0]?.id ?? FLAG_BACKGROUND);
  const backgrounds = [
    ...(isCustomBackground(params.fondo) ? [{ value: params.fondo, thumb: `/media/${params.fondo}`, label: copy.customBackground }] : []),
    ...racePhotos.map((photo) => ({ value: photo.id, thumb: photoUrls(photo.path).thumb, label: photo.caption ?? photo.uploadedBy?.name ?? copy.racePhoto })),
  ];

  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-2xl text-sm text-fg-muted">{copy.description}</p>

      <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {IG_TEMPLATES.map((template) => {
          const active = template === params.plantilla;
          return (
            <Link
              key={template}
              href={`/admin/instagram?plantilla=${template}${params.formato === "historia" ? "&formato=historia" : ""}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col gap-1 rounded-card border border-border border-l-4 p-3 transition-colors hover:border-l-primary",
                active ? "border-l-primary bg-surface-2" : "border-l-border-strong",
              )}
            >
              <span className="font-display font-bold italic uppercase">{copy.templates[template].label}</span>
              <span className="text-xs text-fg-muted">{copy.templates[template].hint}</span>
            </Link>
          );
        })}
      </nav>

      <Card>
        <CardBody>
          <form className="grid gap-4 sm:grid-cols-2" action="/admin/instagram">
            <input type="hidden" name="plantilla" value={params.plantilla} />
            <Field label={copy.format} htmlFor="ig-format" hint={params.formato === "historia" ? copy.storyHint : undefined}>
              <Select id="ig-format" name="formato" defaultValue={params.formato}>
                {Object.keys(IG_FORMATS).map((format) => (
                  <option key={format} value={format}>
                    {copy.formats[format as keyof typeof IG_FORMATS]}
                  </option>
                ))}
              </Select>
            </Field>

            {raceKind && (
              <Field label={copy.race} htmlFor="ig-race">
                <Select id="ig-race" name="carrera" defaultValue={params.carrera ?? ""}>
                  <option value="">{params.plantilla === "proxima" ? copy.autoNext : params.plantilla === "anuncio" ? "—" : copy.autoLast}</option>
                  {raceOptions.map((race) => (
                    <option key={race.id} value={race.id}>
                      {`${race.season.name} · ${raceTitle(race)}`}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            {params.plantilla === "piloto" && (
              <Field label={copy.driver} htmlFor="ig-driver">
                <Select id="ig-driver" name="piloto" defaultValue={params.piloto ?? ""}>
                  <option value="">{copy.allDrivers}</option>
                  {drivers.map((driver) => (
                    <option key={driver.id} value={driver.username!}>
                      {driver.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            {params.plantilla === "piloto" && (
              <>
                <Field label={copy.design} htmlFor="ig-design">
                  <Select id="ig-design" name="diseno" defaultValue={params.diseno}>
                    {IG_DESIGNS.map((design) => (
                      <option key={design} value={design}>
                        {copy.designs[design]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="flex items-end pb-2">
                  <Checkbox id="ig-no-results" name="sinresultados" value="1" defaultChecked={params.sinresultados} label={copy.hideResults} />
                </div>
              </>
            )}

            {params.plantilla === "anuncio" && (
              <>
                <Field label={copy.tag} htmlFor="ig-tag">
                  <Input id="ig-tag" name="etiqueta" maxLength={40} defaultValue={params.etiqueta} placeholder={copy.image.announcement} />
                </Field>
                <Field label={copy.headline} htmlFor="ig-title">
                  <Input id="ig-title" name="titulo" maxLength={120} defaultValue={params.titulo} />
                </Field>
                <Field label={copy.body} htmlFor="ig-body" className="sm:col-span-2">
                  <Textarea id="ig-body" name="texto" maxLength={400} defaultValue={params.texto} />
                </Field>
              </>
            )}

            {params.plantilla === "resultados" && (
              <fieldset className="flex flex-col gap-2 sm:col-span-2">
                <legend className="font-display text-xs font-bold uppercase tracking-wider text-fg-muted">{copy.background}</legend>
                <p className="text-xs text-fg-muted">{copy.backgroundHint}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  {backgrounds.map((option) => (
                    <label key={option.value} className="cursor-pointer" title={option.label}>
                      <input type="radio" name="fondo" value={option.value} defaultChecked={option.value === background} className="peer sr-only" />
                      {/* eslint-disable-next-line @next/next/no-img-element -- uploaded thumbnail */}
                      <img src={option.thumb} alt={option.label} className="size-24 border-2 border-transparent object-cover opacity-70 peer-checked:border-primary peer-checked:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-primary" />
                    </label>
                  ))}
                  <label className="cursor-pointer" title={copy.flagBackground}>
                    <input type="radio" name="fondo" value={FLAG_BACKGROUND} defaultChecked={background === FLAG_BACKGROUND} className="peer sr-only" />
                    <span className="flex size-24 flex-col items-center justify-center gap-1 border-2 border-border bg-surface-2 text-center text-xs text-fg-muted opacity-70 peer-checked:border-primary peer-checked:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                      <Flag className="size-5" /> {copy.flagBackground}
                    </span>
                  </label>
                </div>
              </fieldset>
            )}

            <div className="sm:col-span-2">
              <Button type="submit">
                <Eye /> {copy.preview}
              </Button>
            </div>
          </form>

          {params.plantilla === "resultados" && (
            <form action={uploadInstagramBackground} className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <input type="hidden" name="plantilla" value={params.plantilla} />
              <input type="hidden" name="formato" value={params.formato} />
              {params.carrera && <input type="hidden" name="carrera" value={params.carrera} />}
              <Field label={copy.customBackground} htmlFor="ig-upload" hint={copy.customBackgroundHint} error={uploadError ?? undefined}>
                <div className="flex flex-wrap items-center gap-3">
                  <Input id="ig-upload" name="imagen" type="file" accept="image/*" required className="max-w-sm" />
                  <Button type="submit" variant="secondary">
                    <Upload /> {copy.uploadBackground}
                  </Button>
                </div>
              </Field>
            </form>
          )}
        </CardBody>
      </Card>

      <Section
        title={copy.templates[params.plantilla].label}
        actions={slides.length > 1 && <DownloadAllButton urls={slides.map((slide) => igImageUrl(slide, { download: true }))} label={copy.downloadAll} />}
      >
        {slides.length === 0 ? (
          <EmptyState title={copy.nothing} />
        ) : (
          <div className={cn("grid gap-6", params.formato === "historia" ? "grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3")}>
            {slides.map((slide, i) => (
              <figure key={`${slide.piloto}-${slide.diapo}`} className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- generated on request, not a static asset */}
                <img
                  src={igImageUrl(slide)}
                  width={width}
                  height={height}
                  alt={copy.slide(i + 1)}
                  loading="lazy"
                  className="h-auto w-full border border-border bg-surface-2"
                />
                <figcaption className="flex items-center justify-between gap-2 text-sm text-fg-muted">
                  {slides.length > 1 ? copy.slide(i + 1) : <span />}
                  <a href={igImageUrl(slide, { download: true })} download className={buttonVariants({ variant: "secondary", size: "sm" })}>
                    <Download /> {copy.download}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

export default function AdminInstagramPage({ searchParams }: PageProps<"/admin/instagram">) {
  return (
    <AdminSuspense>
      <InstagramPageContent searchParams={searchParams} />
    </AdminSuspense>
  );
}
