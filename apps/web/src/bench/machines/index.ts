import type { MachineId } from "@brainbuilder/learning-model";
import type { Stage } from "../stage";
import type { Toolbox } from "../materials";
import type { BuildMachine, MachineView } from "./kit";
import { enough, onlyIf } from "./choices";
import { drawerFinder, nextPlease, undoTube } from "./memory";
import { halfAndHalf, pegBoard, twentyQuestions, wayHome } from "./paths";
import { peachSorter, selfTuner, twoHeads } from "./scales";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const builders: Record<MachineId, BuildMachine<any>> = {
  "peach-sorter": peachSorter, "self-tuner": selfTuner, "only-if": onlyIf, enough,
  "undo-tube": undoTube, "next-please": nextPlease, "drawer-finder": drawerFinder,
  "half-and-half": halfAndHalf, "twenty-questions": twentyQuestions, "way-home": wayHome,
  "peg-board": pegBoard, "two-heads": twoHeads,
};
export const buildMachine = (id: MachineId, tools: Toolbox, stage: Stage): MachineView => builders[id](tools, stage);
export { tapped } from "./kit";
export type { MachineView } from "./kit";
