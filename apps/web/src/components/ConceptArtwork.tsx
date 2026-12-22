const illustrations = {
  bookmark: "/images/art/saved-bookmark-v1.png",
  selection: "/images/art/selection-window-v1.png",
  structures: "/images/art/course-structures-v1.png",
};

/** Decorative brand artwork; exact teaching models remain live components. */
export function ConceptArtwork({ art, className = "", priority = false }: { art: keyof typeof illustrations; className?: string; priority?: boolean }) {
  return <img src={illustrations[art]} className={className} alt="" width={960} height={640} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"} />;
}
