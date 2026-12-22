import type { ComponentProps } from "react";
import { Text, useWindowDimensions } from "react-native";

/** Refresh text measurements without remounting its learning-state owner. */
export function LearningText(props: ComponentProps<typeof Text>) {
  const { fontScale } = useWindowDimensions();
  return <Text key={fontScale} {...props} />;
}
