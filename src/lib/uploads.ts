import "server-only";

import { randomBytes } from "crypto";
import { mkdir, unlink } from "fs/promises";
import path from "path";
import sharp from "sharp";

export const MAX_PRODUCT_IMAGES = 8;
export const MAX_PRODUCT_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_PRODUCT_IMAGE_TOTAL_BYTES = 28 * 1024 * 1024;
export const MAX_HERO_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;

export const UPLOAD_ROOT = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "storage", "uploads");

export function resolveUploadPath(relativePath: string) {
  const filePath = path.resolve(UPLOAD_ROOT, relativePath);
  if (filePath !== UPLOAD_ROOT && !filePath.startsWith(`${UPLOAD_ROOT}${path.sep}`)) return null;
  return filePath;
}

export class UploadError extends Error {}

type SaveImagesOptions = {
  folder: string;
  maxFiles: number;
  maxFileBytes: number;
  maxTotalBytes: number;
  maxWidth: number;
};

async function saveImages(files: File[], options: SaveImagesOptions) {
  if (files.length === 0) throw new UploadError("Choose at least one image.");
  if (files.length > options.maxFiles) {
    throw new UploadError(
      options.maxFiles === 1
        ? "Upload one image at a time."
        : `You can upload up to ${options.maxFiles} images at a time.`,
    );
  }

  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  if (totalBytes > options.maxTotalBytes) {
    throw new UploadError("Those images are too large together. Please upload fewer or smaller files.");
  }

  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const directory = path.join(UPLOAD_ROOT, options.folder, folder);
  const savedPaths: string[] = [];
  const urls: string[] = [];

  try {
    await mkdir(directory, { recursive: true });

    for (const file of files) {
      if (file.size > options.maxFileBytes) {
        throw new UploadError(`${file.name} is larger than 8MB.`);
      }
      if (file.type && !file.type.startsWith("image/")) {
        throw new UploadError(`${file.name} is not an image.`);
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      let metadata;
      try {
        metadata = await sharp(buffer, { failOn: "error", limitInputPixels: MAX_IMAGE_PIXELS }).metadata();
      } catch {
        throw new UploadError(`${file.name} could not be read as an image. Try JPG, PNG, WebP, AVIF or GIF.`);
      }
      if (!metadata.width || !metadata.height) {
        throw new UploadError(`${file.name} could not be read as an image.`);
      }

      const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.webp`;
      const filePath = path.join(directory, filename);
      await sharp(buffer, { failOn: "error", limitInputPixels: MAX_IMAGE_PIXELS })
        .rotate()
        .resize({ width: options.maxWidth, height: options.maxWidth, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84, effort: 4 })
        .toFile(filePath);

      savedPaths.push(filePath);
      urls.push(`/uploads/${options.folder}/${folder}/${filename}`);
    }
  } catch (error) {
    await Promise.all(savedPaths.map((filePath) => unlink(filePath).catch(() => undefined)));
    throw error;
  }

  return urls;
}

export function saveProductImages(files: File[]) {
  return saveImages(files, {
    folder: "products",
    maxFiles: MAX_PRODUCT_IMAGES,
    maxFileBytes: MAX_PRODUCT_IMAGE_BYTES,
    maxTotalBytes: MAX_PRODUCT_IMAGE_TOTAL_BYTES,
    maxWidth: 1600,
  });
}

export function saveHeroImages(files: File[]) {
  return saveImages(files, {
    folder: "hero",
    maxFiles: 1,
    maxFileBytes: MAX_HERO_IMAGE_BYTES,
    maxTotalBytes: MAX_HERO_IMAGE_BYTES,
    maxWidth: 2400,
  });
}
