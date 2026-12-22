import { useColorScheme } from "react-native";
import { foundation, learningLight, learningDark } from "@brainbuilder/design-system";
import { headingFont } from "./fonts";
export { learningLight, learningDark, type LearningTheme } from "@brainbuilder/design-system";

export function useLearningAppearance() {
  const dark = useColorScheme() === "dark";
  return { theme: dark ? learningDark : learningLight, displayFont: headingFont as string | undefined };
}

const { bench, depth, radius } = foundation;
/** The one thing to press: a red key with a solid lower edge. The same in light and dark. */
export const redKey = { backgroundColor: bench.go, borderColor: bench.go, borderWidth: 0, borderRadius: radius.control, borderBottomWidth: depth.key, borderBottomColor: bench.goEdge } as const;
export const redKeyInk = bench.onGo;
