import { useFonts } from "expo-font";
import { useColorScheme } from "react-native";

import { learningLight, learningDark } from "@brainbuilder/design-system";
export { learningLight, learningDark, type LearningTheme } from "@brainbuilder/design-system";

export function useLearningAppearance() {
  const dark = useColorScheme() === "dark";
  const [loaded] = useFonts({ Fraunces: require("../../assets/fonts/Fraunces-Variable.ttf") });
  return { theme: dark ? learningDark : learningLight, displayFont: loaded ? "Fraunces" : undefined };
}
