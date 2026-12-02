"use server";

import { redirect } from "next/navigation";
import { parseIgParams } from "@/lib/instagram";
import { requireInstagram } from "@/lib/session";
import { storeInstagramImage, UploadError } from "@/lib/uploads";

/**
 * Upload a custom background for the results podium and come back to the
 * panel with it picked. The form carries the panel's current settings.
 */
export async function uploadInstagramBackground(formData: FormData) {
  await requireInstagram();
  const query = new URLSearchParams();
  for (const [key, value] of formData) if (typeof value === "string" && value) query.set(key, value);
  const params = parseIgParams(query);
  const back = new URLSearchParams({ plantilla: params.plantilla, formato: params.formato });
  if (params.carrera) back.set("carrera", params.carrera);

  const file = formData.get("imagen");
  if (file instanceof File && file.size > 0) {
    try {
      back.set("fondo", await storeInstagramImage(file));
    } catch (error) {
      if (!(error instanceof UploadError)) throw error;
      back.set("error", error.message.slice(0, 120));
    }
  }
  redirect(`/admin/instagram?${back}`);
}
