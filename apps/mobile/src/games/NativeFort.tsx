import { useEffect } from "react";
import { BackHandler, Platform } from "react-native";
import { useReducedMotion } from "../settings/Preferences";
import FortScene from "./FortScene";

export function NativeFort({ onBack }: { onBack: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => back.remove();
  }, [onBack]);

  return <FortScene reduced={reduced} onBack={onBack} dom={{
    style: { flex: 1 },
    scrollEnabled: false,
    bounces: false,
    contentInsetAdjustmentBehavior: "never",
  }} />;
}
