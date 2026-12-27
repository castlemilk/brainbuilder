type Answers = { typescript: string; java: string; cpp: string; go: string };
/** Answers for each set of problems in `learning-model/src/here/sets`, by the same names, fetched when one's opened. */
export const files: Readonly<Record<string, () => Promise<Answers>>> = {
  lists: () => import("./lists"), "lists-far": () => import("./lists-far"), trees: () => import("./trees"), ordered: () => import("./ordered"),
  "chains-piles": () => import("./chains-piles"), words: () => import("./words"), networks: () => import("./networks"), building: () => import("./building"),
};
