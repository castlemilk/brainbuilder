import type { ComponentProps } from "react";
import { Text, useWindowDimensions } from "react-native";
import { setType, useBrandFonts } from "../design/fonts";

/** The app's text. It sets the brand fonts, and refreshes measurements without remounting whatever owns the state. */
export function LearningText({ style, ...props }: ComponentProps<typeof Text>) {
  const { fontScale } = useWindowDimensions();
  const loaded = useBrandFonts();
  return <Text key={fontScale} {...props} style={setType(style, loaded)} />;
}
