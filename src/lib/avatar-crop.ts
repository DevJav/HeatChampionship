/**
 * The square a driver picked out of their photo, as fractions (0–1) of the
 * picture as it's shown upright: `x`/`y` are its top-left corner and `size`
 * its side, relative to the photo's shorter side. Fractions keep it independent
 * of how big the cropper was on screen.
 */
export type AvatarCrop = { x: number; y: number; size: number };

/** Form field names the cropper fills in. */
export const CROP_FIELDS = { x: "cropX", y: "cropY", size: "cropSize" } as const;

/** The crop sent with the form, or null when there's none (or it doesn't make sense). */
export function parseAvatarCrop(formData: FormData): AvatarCrop | null {
  const read = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" && value !== "" ? Number(value) : NaN;
  };
  const crop = { x: read(CROP_FIELDS.x), y: read(CROP_FIELDS.y), size: read(CROP_FIELDS.size) };
  if (![crop.x, crop.y, crop.size].every(Number.isFinite)) return null;
  if (crop.size <= 0 || crop.size > 1 || crop.x < 0 || crop.y < 0 || crop.x >= 1 || crop.y >= 1) return null;
  return crop;
}

/** The crop in pixels of an upright `width` × `height` picture, kept square and inside it. */
export function cropRegion(crop: AvatarCrop, width: number, height: number) {
  const side = Math.max(1, Math.min(Math.round(crop.size * Math.min(width, height)), width, height));
  const left = Math.min(Math.max(0, Math.round(crop.x * width)), width - side);
  const top = Math.min(Math.max(0, Math.round(crop.y * height)), height - side);
  return { left, top, width: side, height: side };
}
