import type { LearningArtworkKey } from "@brainbuilder/learning-model";
import "./learning-artwork.css";

/** These editorial illustrations are decorative; adjacent copy names the content. */
export function LearningArtwork({
  art,
  variant = "cover",
  className = "",
  priority = false,
}: {
  art: LearningArtworkKey;
  variant?: "cover" | "header" | "thumbnail" | "empty";
  className?: string;
  priority?: boolean;
}) {
  const base = `/images/art/${art}-v1`;
  return (
    <img
      className={`learning-art learning-art--${variant} ${className}`}
      src={`${base}-${variant === "thumbnail" ? 320 : 960}.webp`}
      srcSet={
        variant === "thumbnail"
          ? undefined
          : `${base}-320.webp 320w, ${base}-960.webp 960w`
      }
      sizes={
        variant === "header"
          ? "(max-width: 600px) 96px, 240px"
          : "(max-width: 700px) 90vw, 480px"
      }
      width={960}
      height={640}
      alt=""
      decoding="async"
      loading={priority ? "eager" : "lazy"}
    />
  );
}
