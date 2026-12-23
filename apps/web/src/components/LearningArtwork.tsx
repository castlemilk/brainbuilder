import type { LearningArtworkKey } from "@brainbuilder/learning-model";
import "./learning-artwork.css";

const files = import.meta.glob<string>("../../../../packages/design-system/assets/topics/*.webp", { eager: true, query: "?url", import: "default" });
const topics = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));

/** One object for each topic. It's decorative: the words beside it name the content. */
export function LearningArtwork({ art, variant = "cover", className = "", priority = false }: { art: LearningArtworkKey; variant?: "cover" | "header" | "thumbnail" | "empty"; className?: string; priority?: boolean }) {
  // A topic the content pipeline has only just made artwork for won't have its object yet.
  const src = topics[art] ?? `/images/art/${art}-v1-960.webp`, small = topics[`${art}-240`] ?? `/images/art/${art}-v1-320.webp`;
  return <img className={`learning-art learning-art--${variant} ${className}`} src={variant === "thumbnail" ? small : src} width={560} height={560} alt="" decoding="async" loading={priority ? "eager" : "lazy"} />;
}
