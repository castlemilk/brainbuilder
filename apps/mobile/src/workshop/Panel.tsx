import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { optionOrder, type Control, type Question, type Readout, type Tone } from "@brainbuilder/learning-model";
import { foundation } from "@brainbuilder/design-system";
import { LearningText as Text } from "../components/LearningText";
import { Dial, Heading, Key, Words, useTone } from "./parts";

const { bench, radius } = foundation;
/** The same moves as the machine, as ordinary controls. */
export function Controls({ controls, onAct, onAdjust, disabled = false }: { controls: Control<unknown>[]; onAct: (action: unknown) => void; onAdjust: (action: unknown) => void; disabled?: boolean }) {
  const c = useTone();
  const dials = controls.filter((control) => control.kind === "dial");
  const picks = controls.filter((control) => control.kind === "pick");
  const buttons = controls.filter((control) => control.kind === "button");
  // Fifteen short keys read better as a grid than as a stack.
  const small = buttons.filter((button) => button.label.length <= 2);
  const large = buttons.filter((button) => button.label.length > 2);
  if (!controls.length) return null;
  return <View style={styles.controls}>
    {dials.length > 0 && <View style={styles.dials}>{dials.map((dial, i) => <Dial key={dial.id} label={dial.label} value={dial.value} min={dial.min} max={dial.max} step={dial.step} tone={i % 2 ? "flow" : "go"} onChange={(value) => onAdjust(dial.set(value))} />)}</View>}
    {picks.map((pick) => <View key={pick.id} style={styles.pick}><Words style={{ fontWeight: "600" }}>{pick.label}</Words><View style={[styles.options, { backgroundColor: c.selection }]}>{pick.options.map((option) => <Pressable key={option.label} accessibilityRole="button" accessibilityLabel={option.label} accessibilityState={{ selected: option.chosen, disabled }} disabled={disabled} onPress={() => onAdjust(option.action)} style={[styles.option, option.chosen && { backgroundColor: bench.flow }]}><Text style={{ fontSize: 16, lineHeight: 22, fontWeight: option.chosen ? "700" : "600", color: option.chosen ? bench.onFlow : c.ink, textAlign: "center" }}>{option.label}</Text></Pressable>)}</View></View>)}
    {small.length > 0 && <View style={styles.grid}>{small.map((button) => <Pressable key={button.label} accessibilityRole="button" accessibilityLabel={`Look under column ${button.label}`} accessibilityState={{ disabled: disabled || !!button.disabled }} disabled={disabled || button.disabled} onPress={() => onAct(button.action)} style={({ pressed }) => [styles.square, { backgroundColor: c.surface, borderColor: c.casingEdge }, (disabled || button.disabled) && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}><Text style={{ fontSize: 16, lineHeight: 22, fontWeight: "700", color: c.ink }}>{button.label}</Text></Pressable>)}</View>}
    {large.length > 0 && <View style={styles.keys}>{large.map((button) => <Key key={button.id + button.label} label={button.label} kind={button.main ? "go" : "plain"} disabled={disabled || button.disabled} onPress={() => onAct(button.action)} style={styles.wide} />)}</View>}
  </View>;
}

const said: Partial<Record<Tone, string>> = { good: ", right", bad: ", wrong" };
export function Readouts({ readouts }: { readouts: Readout[] }) {
  const c = useTone();
  const paint: Record<Tone, { backgroundColor: string; color: string }> = {
    plain: { backgroundColor: c.canvas, color: c.ink }, good: { backgroundColor: c.successSurface, color: c.success }, bad: { backgroundColor: c.dangerSurface, color: c.danger },
    now: { backgroundColor: bench.flow, color: bench.onFlow }, gone: { backgroundColor: "transparent", color: c.muted },
  };
  return <View style={styles.readouts}>{readouts.map((readout, i) => <View key={i} accessible accessibilityLabel={`${readout.label}: ${readout.items.map((item) => item.text + (said[item.tone] ?? "")).join("; ") || "nothing yet"}`} style={styles.readout}>
    <Words small style={{ fontWeight: "700" }}>{readout.label}</Words>
    <View style={styles.items}>{readout.items.map((item, j) => <View key={j} style={[styles.item, { backgroundColor: paint[item.tone].backgroundColor }, item.tone === "gone" && { borderWidth: 1, borderColor: c.divider }]}>
      {(item.tone === "good" || item.tone === "bad") && <Ionicons name={item.tone === "good" ? "checkmark" : "close"} size={15} color={paint[item.tone].color} />}
      <Text style={{ fontSize: 15, lineHeight: 21, color: paint[item.tone].color, flexShrink: 1 }}>{item.text}</Text></View>)}</View>
  </View>)}</View>;
}

/** One commitment, then the reason. The answer is never shown by colour alone. */
export function Ask({ question, state, chosen, settled = true, onChoose }: { question: Question<unknown>; state: unknown; chosen: number | null; settled?: boolean; onChoose: (option: number) => void }) {
  const c = useTone();
  const answer = question.answer(state);
  const shown = chosen !== null && settled;
  return <View style={styles.ask}>
    <Heading size={19} level={3}>{question.ask}</Heading>
    {optionOrder(question.options, question.ask).map((option) => {
      const mark = !shown ? undefined : option === answer ? "right" : option === chosen ? "wrong" : undefined;
      const text = question.options[option];
      return <Pressable key={option} accessibilityRole="button" accessibilityLabel={mark ? `${text}, ${mark === "right" ? "right answer" : "not this one"}` : text} accessibilityState={{ selected: chosen === option, disabled: chosen !== null }} disabled={chosen !== null} onPress={() => onChoose(option)}
        style={({ pressed }) => [styles.answer, { backgroundColor: c.surface, borderColor: chosen === option ? c.action : c.casingEdge }, mark === "right" && { backgroundColor: c.successSurface, borderColor: c.success }, mark === "wrong" && { backgroundColor: c.dangerSurface, borderColor: c.danger }, pressed && { opacity: 0.7 }]}>
        <Text style={{ flex: 1, fontSize: 17, lineHeight: 24, fontWeight: "600", color: mark === "right" ? c.success : mark === "wrong" ? c.danger : c.ink }}>{text}</Text>
        {mark && <Ionicons name={mark === "right" ? "checkmark" : "close"} size={24} color={mark === "right" ? c.success : c.danger} accessible={false} />}
      </Pressable>;
    })}
    {shown && <View accessible accessibilityLiveRegion="polite"><Words><Text style={{ fontWeight: "700", fontSize: 17, lineHeight: 26, color: c.ink }}>{chosen === answer ? "Yes. " : "Not quite. "}</Text>{chosen === answer ? question.right : question.wrong}</Words></View>}
  </View>;
}

export function Levels({ levels }: { levels: readonly { title: string; body: string }[] }) {
  const c = useTone();
  return <View style={{ gap: 12 }}>{levels.map((one, i) => <View key={one.title} style={[styles.level, { backgroundColor: c.canvas, borderColor: bench.flow, marginLeft: Math.min(i, 3) * 8 }]}><Heading size={17} level={3}>{one.title}</Heading><Words>{one.body}</Words></View>)}</View>;
}

const styles = StyleSheet.create({
  controls: { gap: 18 },
  dials: { flexDirection: "row", flexWrap: "wrap", gap: 16, justifyContent: "center" },
  pick: { gap: 8 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 4, padding: 4, borderRadius: radius.control },
  option: { minHeight: 46, flexGrow: 1, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.inner, justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  square: { width: 48, height: 48, borderRadius: 12, borderWidth: 1, borderBottomWidth: 4, alignItems: "center", justifyContent: "center" },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  wide: { flexGrow: 1 },
  readouts: { gap: 14 },
  readout: { gap: 6 },
  items: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  item: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, maxWidth: "100%" },
  ask: { gap: 10 },
  answer: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 13, borderRadius: radius.control, borderWidth: 1.5, borderBottomWidth: 4 },
  level: { padding: 16, gap: 6, borderRadius: radius.control, borderLeftWidth: 5 },
});
