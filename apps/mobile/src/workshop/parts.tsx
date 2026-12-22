import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Image, PanResponder, Pressable, StyleSheet, View, useColorScheme, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { casings, foundation, learningDark, learningLight, machineStateText, type CasingId, type MachineState, type PartId } from "@brainbuilder/design-system";
import { LearningText as Text } from "../components/LearningText";
import { displayFont } from "../design/fonts";
import { useReducedMotion } from "../settings/Preferences";

const { bench, casing: casingColours, depth, radius, space } = foundation;
const pictures: Record<PartId, number> = {
  scale: require("../../../../packages/design-system/assets/parts/scale.webp"),
  dial: require("../../../../packages/design-system/assets/parts/dial.webp"),
  switch: require("../../../../packages/design-system/assets/parts/switch.webp"),
  loop: require("../../../../packages/design-system/assets/parts/loop.webp"),
  stack: require("../../../../packages/design-system/assets/parts/stack.webp"),
  queue: require("../../../../packages/design-system/assets/parts/queue.webp"),
  drawers: require("../../../../packages/design-system/assets/parts/drawers.webp"),
  columns: require("../../../../packages/design-system/assets/parts/columns.webp"),
  tree: require("../../../../packages/design-system/assets/parts/tree.webp"),
  network: require("../../../../packages/design-system/assets/parts/network.webp"),
  table: require("../../../../packages/design-system/assets/parts/table.webp"),
  gears: require("../../../../packages/design-system/assets/parts/gears.webp"),
};
export function useTone() { return useColorScheme() === "dark" ? learningDark : learningLight; }

export const PartPicture = ({ part, size }: { part: PartId; size: number }) => <Image source={pictures[part]} style={{ width: size, height: size }} resizeMode="contain" accessible={false} />;

export function Heading({ children, size = 24, tone, style, level = 2 }: { children: ReactNode; size?: number; tone?: string; style?: object; level?: 1 | 2 | 3 }) {
  const c = useTone();
  return <Text accessibilityRole="header" aria-level={level} style={[{ fontFamily: displayFont, fontSize: size, lineHeight: Math.round(size * 1.28), color: tone ?? c.ink }, style]}>{children}</Text>;
}
export function Words({ children, quiet, small, tone, style }: { children: ReactNode; quiet?: boolean; small?: boolean; tone?: string; style?: object }) {
  const c = useTone();
  return <Text style={[{ fontSize: small ? 15 : 17, lineHeight: small ? 22 : 26, color: tone ?? (quiet ? c.muted : c.ink), flexShrink: 1 }, style]}>{children}</Text>;
}

/** A moulded key. Red is the one thing to do next, white is everything else. It goes down when you press it. */
export function Key({ label, onPress, kind = "plain", disabled = false, icon, hint, selected, style }: { label: string; onPress: () => void; kind?: "go" | "plain" | "quiet"; disabled?: boolean; icon?: keyof typeof Ionicons.glyphMap; hint?: string; selected?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useTone();
  const ink = kind === "go" ? bench.onGo : kind === "quiet" ? c.action : c.ink;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.key, kind === "quiet" ? styles.quiet : { backgroundColor: kind === "go" ? bench.go : c.surface, borderColor: kind === "go" ? bench.goEdge : c.casingEdge, borderBottomWidth: pressed ? depth.press : depth.key, marginTop: pressed ? depth.key - depth.press : 0 }, kind === "plain" && { borderWidth: 1, borderBottomWidth: pressed ? depth.press : depth.key }, disabled && styles.off, pressed && kind === "quiet" && { opacity: 0.6 }, style]}>
    <Text style={{ fontSize: 17, lineHeight: 24, fontWeight: "700", color: ink, textAlign: "center", flexShrink: 1, textDecorationLine: kind === "quiet" ? "underline" : "none" }}>{label}</Text>
    {icon && <Ionicons name={icon} size={20} color={ink} accessible={false} />}
  </Pressable>;
}

/** State in a shape, a colour and a word, so none of them has to carry it alone. */
export function Lamp({ state, children }: { state: MachineState; children?: string }) {
  const c = useTone();
  return <View style={styles.lamp}>
    <View style={[styles.bulb, { borderColor: c.muted, borderRadius: state === "boxed" ? 5 : 9, backgroundColor: state === "running" ? bench.flow : "transparent" }]}>
      {state === "building" && <View style={styles.half} />}
      {state === "drifting" && <View style={styles.needle} />}
    </View>
    <Text style={{ fontSize: 15, lineHeight: 21, color: c.muted, flexShrink: 1 }}>{children ?? machineStateText[state].label}</Text>
  </View>;
}

/** Lesson position as marbles in a tube. It says where you are and never what you know. */
export function StepTube({ steps, current, label = "Step", onBench = false, centred = false }: { steps: number; current: number; label?: string; onBench?: boolean; centred?: boolean }) {
  const c = useTone();
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={`${label} ${current + 1} of ${steps}`} accessibilityValue={{ min: 1, max: steps, now: current + 1 }} style={[styles.tube, { backgroundColor: onBench ? "rgba(255,255,255,0.22)" : c.selection }, centred && { alignSelf: "center" }]}>
    {Array.from({ length: steps }, (_, i) => <View key={i} style={[styles.marble, { backgroundColor: i < current ? bench.flow : i === current ? bench.go : onBench ? "rgba(255,255,255,0.4)" : c.divider }]} />)}
  </View>;
}

/** Turn it by dragging, or a step at a time with the two buttons. */
export function Dial({ label, value, min, max, step, onChange, tone = "go" }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; tone?: "go" | "flow" }) {
  const c = useTone();
  const latest = useRef({ value, onChange }); latest.current = { value, onChange };
  const from = useRef(value);
  const settle = (next: number) => { const kept = Math.max(min, Math.min(max, min + Math.round((next - min) / step) * step)); return Number(kept.toFixed(4)); };
  const turn = (next: number) => { const kept = settle(next); if (kept !== latest.current.value) latest.current.onChange(kept); };
  const drag = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    // The page mustn't scroll away while a dial is being turned.
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { from.current = latest.current.value; },
    onPanResponderMove: (_, { dx, dy }) => turn(from.current + ((dx - dy) / 170) * (max - min)),
  })).current;
  const angle = -132 + ((value - min) / (max - min)) * 264;
  const colour = tone === "go" ? [bench.go, bench.goEdge] : [bench.flow, bench.flowEdge];
  return <View style={styles.dial}>
    <View {...drag.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value, text: String(value) }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(event) => turn(value + (event.nativeEvent.actionName === "increment" ? step : -step))} style={styles.face}>
      {Array.from({ length: 11 }, (_, i) => <View key={i} style={[styles.tickRay, { transform: [{ rotate: `${-132 + i * 26.4}deg` }] }]}><View style={{ width: 4, height: 8, borderRadius: 2, backgroundColor: c.boundary }} /></View>)}
      <View style={[styles.knob, { backgroundColor: colour[0], borderColor: colour[1], transform: [{ rotate: `${angle}deg` }] }]}><View style={styles.pointer} /></View>
    </View>
    <Text style={{ fontSize: 16, lineHeight: 22, fontWeight: "600", color: c.ink, textAlign: "center" }}>{label}</Text>
    <View style={styles.dialRow}>
      <Turn label={`Turn ${label} down`} icon="remove" disabled={value <= min} onPress={() => turn(value - step)} />
      <Text accessibilityLiveRegion="polite" style={{ fontFamily: displayFont, fontSize: 18, lineHeight: 26, color: c.ink, minWidth: 40, textAlign: "center" }}>{String(value)}</Text>
      <Turn label={`Turn ${label} up`} icon="add" disabled={value >= max} onPress={() => turn(value + step)} />
    </View>
  </View>;
}
function Turn({ label, icon, disabled, onPress }: { label: string; icon: "add" | "remove"; disabled: boolean; onPress: () => void }) {
  const c = useTone();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={2} style={({ pressed }) => [styles.turn, { backgroundColor: c.surface, borderColor: c.casingEdge }, disabled && styles.off, pressed && { opacity: 0.6 }]}><Ionicons name={icon} size={20} color={c.ink} /></Pressable>;
}

/** The learner's own colour for a machine. */
export function CasingPicker({ value, onChange }: { value: CasingId; onChange: (casing: CasingId) => void }) {
  const c = useTone();
  return <View style={{ gap: space.sm }}><Words style={{ fontWeight: "600" }}>Casing colour</Words><View accessibilityRole="radiogroup" accessibilityLabel="Casing colour" style={styles.casings}>{casings.map((one) => {
    const chosen = one.id === value;
    return <Pressable key={one.id} accessibilityRole="radio" accessibilityLabel={one.label} accessibilityState={{ checked: chosen }} onPress={() => onChange(one.id)} style={styles.casing}>
      <View style={[styles.swatch, { backgroundColor: casingColours[one.id], borderColor: chosen ? c.action : c.boundary, borderWidth: chosen ? 4 : 1 }]}>{chosen && <Ionicons name="checkmark" size={20} color={one.id === "night" ? "#FFFFFF" : bench.ink} />}</View>
      <Text style={{ fontSize: 14, lineHeight: 20, color: chosen ? c.ink : c.muted, fontWeight: chosen ? "700" : "400" }}>{one.label}</Text>
    </Pressable>;
  })}</View></View>;
}

export type Mood = "curious" | "pleased" | "puzzled" | "resting";
/** The learner's apprentice, drawn from plain shapes. It asks and reacts; it never scores anyone. */
export function Apprentice({ size = 140, mood = "curious", casing = "#FFFFFF", look = [0, 0] }: { size?: number; mood?: Mood; casing?: string; look?: readonly [number, number] }) {
  const k = size / 200;
  const at = (left: number, top: number, width: number, height: number, backgroundColor: string, round = 0): ViewStyle => ({ position: "absolute", left: left * k, top: top * k, width: width * k, height: height * k, backgroundColor, borderRadius: round * k });
  const dot = (x: number, y: number, r: number, colour: string) => at(x - r, y - r, r * 2, r * 2, colour, r);
  const [x, y] = mood === "pleased" ? [0, -0.3] : look;
  const eye = mood === "pleased" ? [27, 15] : [24, 12];
  const reduced = useReducedMotion();
  const lid = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || mood === "resting") { lid.setValue(0); return; }
    const blink = Animated.loop(Animated.sequence([Animated.delay(3600), Animated.timing(lid, { toValue: 1, duration: 90, useNativeDriver: true }), Animated.timing(lid, { toValue: 0, duration: 130, useNativeDriver: true })]));
    blink.start();
    return () => blink.stop();
  }, [reduced, mood, lid]);
  const covered = mood === "resting" ? 34 : mood === "puzzled" ? 20 : 0;
  return <View style={{ width: size, height: size * 1.03 }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <View style={at(66, 172, 68, 28, bench.go, 10)} /><View style={at(58, 188, 84, 16, bench.go, 8)} />
    <View style={at(8, 98, 22, 42, bench.flow, 10)} /><View style={at(170, 98, 22, 42, bench.flow, 10)} />
    <View style={[at(50, 10, 100, 56, "#DDE3FF"), { borderTopLeftRadius: 50 * k, borderTopRightRadius: 50 * k, overflow: "hidden" }]}>
      {([[20, 40, 12, bench.go], [45, 39, 13, bench.flow], [71, 40, 12, bench.field], [33, 19, 11, "#FFFFFF"], [58, 17, 11.5, bench.go], [87, 36, 8, "#FFFFFF"]] as const).map(([mx, my, r, colour], i) => <View key={i} style={dot(mx, my, r, colour)} />)}
    </View>
    <View style={[at(22, 62, 156, 116, casing, 36), { borderWidth: 1, borderColor: "rgba(16,21,56,0.14)" }]} />
    <View style={at(40, 54, 120, 17, bench.flow, 8.5)} />
    <View style={dot(100, 118, 46, bench.go)} />
    <View style={[dot(100, 118, 35, bench.ink), { overflow: "hidden" }]}>
      <View style={dot(35 + x * 11, 35 + y * 11, eye[0], "#8FA2FF")} /><View style={dot(35 + x * 11, 35 + y * 11, eye[1], bench.ink)} /><View style={dot(43 + x * 11, 26 + y * 11, 6, "#FFFFFF")} />
      <View style={at(-5, -5, 80, covered + 5, bench.go)} />
      <Animated.View style={[at(-5, -5, 80, 80, bench.go), { opacity: lid }]} />
    </View>
  </View>;
}

const lockups = { light: require("../../assets/brand/lockup-light.png"), dark: require("../../assets/brand/lockup-dark.png") };
export const Lockup = ({ height = 30 }: { height?: number }) => <Image source={lockups[useColorScheme() === "dark" ? "dark" : "light"]} accessibilityRole="image" accessibilityLabel="Brainbuilder" style={{ height, width: height * lockupRatio }} resizeMode="contain" />;
const lockupRatio = 910 / 120;


const styles = StyleSheet.create({
  key: { minHeight: 54, paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.control, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, maxWidth: "100%" },
  quiet: { minHeight: 48, paddingHorizontal: 2 },
  off: { opacity: 0.45 },
  lamp: { flexDirection: "row", alignItems: "center", gap: 8 },
  bulb: { width: 18, height: 18, borderWidth: 2.5, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  half: { position: "absolute", right: 0, top: 0, bottom: 0, width: "50%", backgroundColor: bench.go },
  needle: { width: 3.5, height: 9, borderRadius: 2, backgroundColor: bench.go, transform: [{ rotate: "48deg" }, { translateY: -2 }] },
  tube: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, padding: 5, borderRadius: 20 },
  marble: { width: 14, height: 14, borderRadius: 7 },
  dial: { alignItems: "center", gap: 6, flexGrow: 1, flexBasis: 130, maxWidth: 220 },
  face: { width: 120, height: 120, alignItems: "center", justifyContent: "center" },
  tickRay: { position: "absolute", width: 4, height: 116, alignItems: "center" },
  knob: { width: 78, height: 78, borderRadius: 39, borderWidth: 6, alignItems: "center" },
  pointer: { width: 7, height: 20, borderRadius: 4, backgroundColor: bench.ink, marginTop: 5 },
  dialRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  turn: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderBottomWidth: 4, alignItems: "center", justifyContent: "center" },
  casings: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  casing: { alignItems: "center", gap: 4, minWidth: 52 },
  swatch: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
});
