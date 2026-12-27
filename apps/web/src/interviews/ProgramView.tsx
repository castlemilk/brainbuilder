import type { Block } from "@brainbuilder/courseware/kit";
import { findCodingProblem } from "@brainbuilder/learning-model";
import { FigureView } from "../design/course/Figures";
import { Rich } from "../design/course/Rich";
import { LanguagePicker } from "../design/icons";
import { useCodeLanguage } from "../stepper/language";
import { answerFor } from "../workbench/work";
import "./interviews.css";

/** The answer a problem's own page would show, in the language somebody writes. */
export default function ProgramView({ block }: { block: Extract<Block, { kind: "program" }> }) {
  const [language, keep] = useCodeLanguage(), problem = findCodingProblem(block.problem)!;
  return <section className="iv-program" aria-label={block.title}><header><div><h3>{block.title}</h3><p><Rich>{block.text}</Rich></p></div><LanguagePicker language={language} onPick={keep} /></header>
    <FigureView figure={{ kind: "code", label: `${problem.title}, the whole answer`, language, code: answerFor(problem, language).answer, frames: [{ lines: [] }] }} /></section>;
}
