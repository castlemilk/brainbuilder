import * as Font from "expo-font";
import { useSyncExternalStore } from "react";
import { StyleSheet, type StyleProp, type TextStyle } from "react-native";

/** One file per weight: Android can't pick a weight out of a variable font. */
const files = {
  "Unbounded-Bold": require("../../assets/fonts/Unbounded-Bold.ttf"),
  "Onest-Regular": require("../../assets/fonts/Onest-Regular.ttf"),
  "Onest-SemiBold": require("../../assets/fonts/Onest-SemiBold.ttf"),
  "Onest-Bold": require("../../assets/fonts/Onest-Bold.ttf"),
};
/** Headings in the new screens, at the size they ask for. */
export const displayFont = "Unbounded-Bold";
/** Headings in screens that were sized for a narrower face. Set in the same font, a fifth smaller. */
export const headingFont = "Heading";
const headingScale = 0.8;

let ready = false;
let started = false;
const waiting = new Set<() => void>();
function subscribe(listener: () => void) {
  waiting.add(listener);
  if (!started) {
    started = true;
    // Without the files the app still reads fine in the system font.
    void Promise.resolve(Font.loadAsync(files)).then(() => { ready = true; for (const tell of [...waiting]) tell(); }, () => {});
  }
  return () => { waiting.delete(listener); };
}
export const useBrandFonts = () => useSyncExternalStore(subscribe, () => ready, () => ready);

const heavy = (weight: TextStyle["fontWeight"]) => (weight === "bold" ? 700 : Number(weight) || 400);
/** Turns a weight into the right file, and leaves code and other named fonts alone. */
export function setType(style: StyleProp<TextStyle>, loaded: boolean): StyleProp<TextStyle> {
  const { fontFamily, fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  const heading = fontFamily === headingFont;
  if (fontFamily && !heading && fontFamily !== displayFont) return style;
  const size = heading ? { fontSize: rest.fontSize && Math.round(rest.fontSize * headingScale), lineHeight: rest.lineHeight && Math.round(rest.lineHeight * headingScale) } : {};
  if (!loaded) return { ...rest, ...size, fontWeight: fontFamily ? "700" : fontWeight };
  const weight = heavy(fontWeight);
  return { ...rest, ...size, fontFamily: fontFamily ? displayFont : weight >= 700 ? "Onest-Bold" : weight >= 500 ? "Onest-SemiBold" : "Onest-Regular" };
}
