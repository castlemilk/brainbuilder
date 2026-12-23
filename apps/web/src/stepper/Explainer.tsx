import { algorithmsKit, type Explainer } from "@brainbuilder/courseware/kit";
import { ArrowRight } from "../design/icons/glyphs";
import type { ReactNode } from "react";
import { ActionLink } from "../design/components";
import { BlockView, CourseProvider, Rich, termMap } from "../design/course";
import type { Navigate } from "../lib/navigation";
import { Sheet } from "./Sheet";

const words = termMap(algorithmsKit.terms);
/** The short version of a topic, beside whatever you were doing. */
export function ExplainerSheet({ explainer, open, onClose, onNavigate, children }: { explainer: Explainer; open: boolean; onClose: () => void; onNavigate: Navigate; children?: ReactNode }) {
  return <Sheet title={explainer.title} open={open} onClose={onClose}><CourseProvider value={{ terms: words, onNavigate }}>
    <p className="st-idea"><Rich>{explainer.idea}</Rich></p>
    {explainer.show && <BlockView block={explainer.show} />}
    {explainer.trap && <BlockView block={explainer.trap} />}
    <footer>{children}<ActionLink href={explainer.href} onNavigate={onNavigate}>Take the whole lesson, {explainer.minutes} minutes<ArrowRight size={20} aria-hidden="true" /></ActionLink></footer>
  </CourseProvider></Sheet>;
}
