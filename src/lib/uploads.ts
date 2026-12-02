import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { cropRegion, type AvatarCrop } from "./avatar-crop";
import { largeAvatar } from "./avatars";
import { t } from "@/i18n";

/**
 * Uploaded photos live on disk next to the database (data/uploads by default)
 * and are served by app/media/[...path]/route.ts. Back up data/ to keep both.
 */
// turbopackIgnore: runtime data, not part of the build (otherwise the whole project gets traced)
export const UPLOAD_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "uploads"),
);

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 10;

/** Absolute path for a stored file, or null if it would escape UPLOAD_DIR. */
export function resolveUpload(relativePath: string) {
  const absolute = path.resolve(UPLOAD_DIR, relativePath);
  return absolute.startsWith(UPLOAD_DIR + path.sep) ? absolute : null;
}

/** Public URLs for a stored photo and its thumbnail. */
export function photoUrls(storedPath: string) {
  return {
    full: `/media/${storedPath}`,
    thumb: `/media/${storedPath.replace(/\.webp$/, "-thumb.webp")}`,
  };
}

export class UploadError extends Error {}

/**
 * Store an uploaded image as WebP (max 2000px) plus a 600px thumbnail.
 * Returns the stored path relative to UPLOAD_DIR.
 */
export async function storeRacePhoto(raceId: string, file: File) {
  if (!file.type.startsWith("image/")) throw new UploadError(t.forms.uploads.notAnImageNamed(file.name));
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(t.forms.uploads.tooBigNamed(file.name));

  const input = Buffer.from(await file.arrayBuffer());
  const storedPath = path.posix.join("races", raceId, `${randomUUID()}.webp`);
  const absolute = resolveUpload(storedPath);
  if (!absolute) throw new UploadError(t.forms.uploads.invalidPath);
  await mkdir(path.dirname(absolute), { recursive: true });

  try {
    // rotate() applies the phone's EXIF orientation before metadata is dropped
    const image = sharp(input).rotate();
    const [full, thumb] = await Promise.all([
      image.clone().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
      image.clone().resize(600, 600, { fit: "cover" }).webp({ quality: 75 }).toBuffer(),
    ]);
    await writeFile(absolute, full);
    await writeFile(absolute.replace(/\.webp$/, "-thumb.webp"), thumb);
  } catch {
    throw new UploadError(t.forms.uploads.couldNotProcessNamed(file.name));
  }

  return storedPath;
}

/**
 * Store a profile picture as a 256px square WebP, plus a 1024px one to open it up.
 * `crop` is the square the driver picked; without one the middle of the photo is used.
 * Returns the path of the small one, relative to UPLOAD_DIR.
 */
export async function storeAvatar(userId: string, file: File, crop: AvatarCrop | null = null) {
  if (!file.type.startsWith("image/")) throw new UploadError(t.forms.uploads.notAnImage);
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(t.forms.uploads.tooBig);

  const storedPath = path.posix.join("users", userId, `${randomUUID()}.webp`);
  const absolute = resolveUpload(storedPath);
  if (!absolute) throw new UploadError(t.forms.uploads.invalidPath);
  await mkdir(path.dirname(absolute), { recursive: true });

  try {
    const input = Buffer.from(await file.arrayBuffer());
    // rotate() turns phone photos upright first, so the crop matches what the cropper showed
    const image = sharp(input).rotate();
    if (crop) {
      const { width = 0, height = 0, orientation = 1 } = await sharp(input).metadata();
      const sideways = orientation >= 5; // EXIF orientations 5–8 swap width and height
      image.extract(cropRegion(crop, sideways ? height : width, sideways ? width : height));
    }
    const [avatar, full] = await Promise.all([
      image.clone().resize(256, 256, { fit: "cover" }).webp({ quality: 85 }).toBuffer(),
      image.clone().resize(1024, 1024, { fit: "cover" }).webp({ quality: 82 }).toBuffer(),
    ]);
    await writeFile(absolute, avatar);
    await writeFile(largeAvatar(absolute), full);
  } catch {
    throw new UploadError(t.forms.uploads.couldNotProcess);
  }
  return storedPath;
}

/** Store an article image (banner or inline) as WebP, max 2000px. Returns the path relative to UPLOAD_DIR. */
export function storeArticleImage(file: File) {
  return storeImage("articles", file);
}

/** Store a custom background for an Instagram image (see /admin/instagram), like an article image. */
export function storeInstagramImage(file: File) {
  return storeImage(INSTAGRAM_DIR, file);
}

export const INSTAGRAM_DIR = "instagram";

/** An image as WebP, max 2000px, under `folder`. Returns the path relative to UPLOAD_DIR. */
async function storeImage(folder: string, file: File) {
  if (!file.type.startsWith("image/")) throw new UploadError(t.forms.uploads.notAnImage);
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(t.forms.uploads.tooBig);

  const storedPath = path.posix.join(folder, `${randomUUID()}.webp`);
  const absolute = resolveUpload(storedPath);
  if (!absolute) throw new UploadError(t.forms.uploads.invalidPath);
  await mkdir(path.dirname(absolute), { recursive: true });

  try {
    const cover = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    await writeFile(absolute, cover);
  } catch {
    throw new UploadError(t.forms.uploads.couldNotProcess);
  }
  return storedPath;
}

/** "/media/users/…/x.webp" → "users/…/x.webp" (only for files we stored). */
export function storedPathFromUrl(url: string | null | undefined) {
  return url?.startsWith("/media/") ? url.slice("/media/".length) : null;
}

export async function deleteStoredFile(storedPath: string) {
  const absolute = resolveUpload(storedPath);
  if (absolute) await rm(absolute, { force: true });
}

export async function deleteStoredPhoto(storedPath: string) {
  for (const variant of [storedPath, storedPath.replace(/\.webp$/, "-thumb.webp")]) {
    const absolute = resolveUpload(variant);
    if (absolute) await rm(absolute, { force: true });
  }
}

export async function deleteStoredAvatar(storedPath: string) {
  for (const variant of [storedPath, largeAvatar(storedPath)]) {
    const absolute = resolveUpload(variant);
    if (absolute) await rm(absolute, { force: true });
  }
}
