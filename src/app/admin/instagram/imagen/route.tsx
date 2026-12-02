import { ImageResponse } from "next/og";
import { renderIgImage } from "@/components/og/instagram/templates";
import { IG_FORMATS, igFileName, parseIgParams } from "@/lib/instagram";
import { ogFonts } from "@/lib/og-fonts";
import { canUseInstagram, getCurrentUser } from "@/lib/session";

/** An Instagram image from a template (see /admin/instagram). Admins and RR. PP. only; `descargar=1` saves it as a file. */
export async function GET(request: Request) {
  if (!canUseInstagram(await getCurrentUser())) return new Response("Not found", { status: 404 });

  const query = new URL(request.url).searchParams;
  const params = parseIgParams(query);
  const image = await renderIgImage(params);
  if (!image) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = { "Cache-Control": "private, no-store" };
  if (query.get("descargar")) headers["Content-Disposition"] = `attachment; filename="${igFileName(params, image.subject)}"`;

  return new ImageResponse(image.element, { ...IG_FORMATS[params.formato], fonts: await ogFonts(), headers });
}
