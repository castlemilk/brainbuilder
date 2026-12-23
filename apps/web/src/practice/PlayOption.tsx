import { ChevronRight } from "../design/icons/glyphs";
import type { LearningArtworkKey } from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { RouteLink } from "../components/RouteLink";
import type { Navigate } from "../lib/navigation";

type PlayOptionProps = {
  label: string;
  title: string;
  detail: string;
  art: LearningArtworkKey;
  to: string;
  onNavigate: Navigate;
};

export function PlayOption({ label, title, detail, art, to, onNavigate }: PlayOptionProps) {
  return (
    <RouteLink className="play-option" aria-label={label} to={to} onNavigate={onNavigate}>
      <LearningArtwork art={art} variant="thumbnail" />
      <span>
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <ChevronRight size={20} aria-hidden="true" />
    </RouteLink>
  );
}
