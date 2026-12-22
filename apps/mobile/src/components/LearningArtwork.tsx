import {
  Image,
  StyleSheet,
  type StyleProp,
  type ImageStyle,
} from "react-native";
import type { LearningArtworkKey } from "@brainbuilder/learning-model";

const artwork = {
  "chance-table": require("../../assets/learning-art/chance-table-v1.png"),
  "draw-and-return": require("../../assets/learning-art/draw-and-return-v1.png"),
  "sample-notebook": require("../../assets/learning-art/sample-notebook-v1.png"),
  "child-development": require("../../assets/learning-art/child-development-v1.png"),
  "discovery-atlas": require("../../assets/learning-art/discovery-atlas-v1.png"),
  "software-logic": require("../../assets/learning-art/software-logic-v1.png"),
  "science-world": require("../../assets/learning-art/science-world-v1.png"),
  "design-studio": require("../../assets/learning-art/design-studio-v1.png"),
  "history-archive": require("../../assets/learning-art/history-archive-v1.png"),
  "play-workbench": require("../../assets/learning-art/play-workbench-v1.png"),
  "saved-library": require("../../assets/learning-art/saved-library-v1.png"),
  "growing-understanding": require("../../assets/learning-art/growing-understanding-v1.png"),
  "material-workshop": require("../../assets/learning-art/material-workshop-v1.png"),
} satisfies Record<LearningArtworkKey, number>;

export function LearningArtwork({
  art,
  thumbnail = false,
  style,
}: {
  art: LearningArtworkKey;
  thumbnail?: boolean;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={artwork[art]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      resizeMode="cover"
      style={[styles.cover, thumbnail && styles.thumbnail, style]}
    />
  );
}
const styles = StyleSheet.create({
  cover: {
    width: "100%",
    aspectRatio: 1.5,
    borderRadius: 16,
    backgroundColor: "#f7f4e8",
    maxHeight: 210,
  },
  thumbnail: {
    width: 64,
    height: 64,
    aspectRatio: 1,
    borderRadius: 12,
    flexShrink: 0,
  },
});
