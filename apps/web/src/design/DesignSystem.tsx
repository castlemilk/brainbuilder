import { DesignBook } from "./book/DesignBook";
import { ElementsWorkshop } from "./ElementsWorkshop";
import { ReferenceLibrary } from "./ReferenceLibrary";

/** Developer reference at /design-system. It uses production components and never writes learner records. */
export function DesignSystem({ elements = false, references = false }: { elements?: boolean; references?: boolean }) {
  return references ? <ReferenceLibrary /> : elements ? <ElementsWorkshop /> : <DesignBook />;
}
