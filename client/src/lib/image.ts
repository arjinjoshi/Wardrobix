// Shown when an image is missing or fails to load.
export const PLACEHOLDER_IMAGE = "/placeholder.svg";

const CLOUDINARY_UPLOAD = "/image/upload/";

/**
 * Ask Cloudinary for a resized, compressed copy instead of the original
 * upload (product photos are uploaded at up to ~6000px and several MB).
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizedImageUrl(
  url: string | null | undefined,
  width: number,
): string {
  if (!url) return PLACEHOLDER_IMAGE;

  const index = url.indexOf(CLOUDINARY_UPLOAD);
  if (!url.includes("res.cloudinary.com") || index === -1) return url;

  const head = url.slice(0, index + CLOUDINARY_UPLOAD.length);
  const tail = url.slice(index + CLOUDINARY_UPLOAD.length);

  // Already transformed (e.g. "f_auto,q_auto/..."): leave it alone.
  if (/^[a-z]{1,3}_[^/]*\//.test(tail)) return url;

  return `${head}f_auto,q_auto,c_limit,w_${width}/${tail}`;
}
