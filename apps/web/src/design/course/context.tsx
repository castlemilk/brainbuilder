import type { PartId } from "@brainbuilder/design-system";
import type { Term } from "@brainbuilder/courseware/kit";
import { createContext, useContext } from "react";
import type { Navigate } from "../../lib/navigation";

/** What a block needs from the page around it. The kit draws; the page decides what's remembered. */
export type CourseSurroundings = {
  terms: ReadonlyMap<string, Term>;
  /** Called the first time a word's card is opened. */
  onMeet?: (term: string) => void;
  /** First answers and what the reader wrote, by block. */
  first?: Readonly<Record<string, boolean>>;
  said?: Readonly<Record<string, string>>;
  onAnswer?: (block: string, right: boolean) => void;
  onSay?: (block: string, text: string) => void;
  machine?: (id: string) => { title: string; part: PartId; built: boolean } | undefined;
  onNavigate?: Navigate;
};
const Surroundings = createContext<CourseSurroundings>({ terms: new Map() });
export const CourseProvider = Surroundings.Provider;
export const useCourse = () => useContext(Surroundings);
export const termMap = (terms: readonly Term[]) => new Map(terms.map((term) => [term.id, term]));
