import { pieces, type Words } from "@brainbuilder/courseware/kit";
import { Fragment } from "react";
import { useCourse } from "./context";
import { Tip } from "./Tip";

/** Course writing with its marks drawn. Inside a card, words stay plain, so cards never open cards. */
export function Rich({ children, flat = false }: { children: Words; flat?: boolean }) {
  const { terms, onMeet } = useCourse();
  return <>{pieces(children).map((piece, i) => {
    if (piece.kind === "strong") return <strong key={i}>{piece.text}</strong>;
    if (piece.kind === "code") return <code key={i} className="ck-code-word">{piece.text}</code>;
    const term = piece.kind === "term" && terms.get(piece.term);
    if (!term) return <Fragment key={i}>{piece.text}</Fragment>;
    if (flat) return <strong key={i}>{piece.text === term.id ? term.word : piece.text}</strong>;
    return <Tip inline key={i} className="ck-term" title={term.word} text={<Rich flat>{term.means}</Rich>} more={term.more && <Rich flat>{term.more}</Rich>} onOpen={() => onMeet?.(term.id)}>{piece.text === term.id ? term.word : piece.text}</Tip>;
  })}</>;
}
