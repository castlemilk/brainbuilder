import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { machine, type CasingName, type MachineId } from "@brainbuilder/learning-model";
import { foundation } from "@brainbuilder/design-system";
import { useReducedMotion } from "../settings/Preferences";
import MachineScene from "./MachineScene";
import { PartPicture } from "./parts";

type Props = {
  id: MachineId; state: unknown;
  /** Changes when the machine should jump to its state instead of moving there. */
  scene: number;
  casing?: CasingName; open?: number; hurry?: boolean;
  onTap?: (action: unknown) => void; onSettled?: (state: unknown) => void; style?: StyleProp<ViewStyle>;
};
/** Longer than any machine takes. If the picture stops answering, the lesson carries on without it. */
const patience = 20_000;

/** The machine itself. Everything here can also be read and pressed below it, so screen readers skip it. */
export function MachineStage({ id, state, scene, casing = "chalk", open = 0, hurry = false, onTap, onSettled, style }: Props) {
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [turn, setTurn] = useState({ count: 0, state, scene });
  // Counted while drawing, so the picture never gets a new state with an old number.
  let now = turn;
  if (turn.state !== state || turn.scene !== scene) { now = { count: turn.count + 1, state, scene }; setTurn(now); }
  const latest = useRef({ onTap, onSettled }); latest.current = { onTap, onSettled };
  const answered = useRef(-1);
  const settle = (count: number, shown: unknown) => { if (answered.current >= count) return; answered.current = count; latest.current.onSettled?.(shown); };
  useEffect(() => {
    if (status !== "ready") { settle(now.count, now.state); return; }
    const timer = setTimeout(() => settle(now.count, now.state), patience);
    return () => clearTimeout(timer);
  }, [now.count, status]);

  return <View style={[styles.stage, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
    {status !== "unavailable" && <View style={StyleSheet.absoluteFill}><MachineScene key={id} id={id} state={JSON.stringify(state)} scene={scene} turn={now.count} casing={casing} open={open} hurry={hurry} reduced={reduced}
      onStatus={(next) => setStatus(next)} onTap={(action) => latest.current.onTap?.(JSON.parse(action))} onShown={(count) => { if (count === now.count) settle(count, now.state); }}
      dom={{ style: { flex: 1, backgroundColor: foundation.bench.field }, scrollEnabled: false, bounces: false, contentInsetAdjustmentBehavior: "never" }} /></View>}
    {status !== "ready" && <View style={[StyleSheet.absoluteFill, styles.still]} pointerEvents="none"><PartPicture part={machine(id)!.part} size={230} /></View>}
  </View>;
}
const styles = StyleSheet.create({
  stage: { backgroundColor: foundation.bench.field, overflow: "hidden" },
  still: { alignItems: "center", justifyContent: "center", backgroundColor: foundation.bench.field },
});
