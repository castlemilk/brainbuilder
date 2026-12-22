import { Image, type ImageStyle, type StyleProp } from "react-native";

const illustrations = {
  bookmark: require("../../assets/learning-art/saved-bookmark-v1.png"),
  selection: require("../../assets/learning-art/selection-window-v1.png"),
  structures: require("../../assets/learning-art/course-structures-v1.png"),
};

/** Conceptual brand artwork; exact teaching models remain live components. */
export function ConceptArtwork({ art, style }: { art: keyof typeof illustrations; style?: StyleProp<ImageStyle> }) {
  return <Image source={illustrations[art]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" resizeMode="contain" style={[{ width: "100%", aspectRatio: 1.5 }, style]} />;
}
