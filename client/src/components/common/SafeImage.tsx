import { optimizedImageUrl, PLACEHOLDER_IMAGE } from "@/lib/image";
import { useState, type ImgHTMLAttributes } from "react";

type SafeImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | null | undefined;
  // Widest size the image is drawn at, in CSS pixels (doubled for retina).
  width?: number;
};

/**
 * <img> for remote catalogue images: requests a resized Cloudinary copy,
 * loads lazily, and falls back to a local placeholder if the URL is
 * missing or broken, so nobody ever sees a broken-image icon.
 */
export function SafeImage({
  src,
  width = 800,
  alt = "",
  loading = "lazy",
  decoding = "async",
  ...rest
}: SafeImageProps) {
  const resolved = optimizedImageUrl(src, width * 2);
  // Remember which URL failed, so a new src gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <img
      {...rest}
      src={failedSrc === resolved ? PLACEHOLDER_IMAGE : resolved}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={() => {
        if (resolved !== PLACEHOLDER_IMAGE) setFailedSrc(resolved);
      }}
    />
  );
}
