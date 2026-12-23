import { foundation, machineStateText, type CasingId, type MachineState, type PartId } from "@brainbuilder/design-system";
import { pieces, type Block, type Choice, type PictureId } from "@brainbuilder/courseware/kit";
import { optionOrder } from "@brainbuilder/learning-model";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Image, PanResponder, Pressable, StyleSheet, Text, View, useColorScheme, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { apprentices, coursePictures, icons, partPictures, type IconId } from "./pictures";

const { bench, radius, depth, type, control } = foundation;
export { bench, radius, depth };
export const useColours = () => foundation.color[useColorScheme() === "dark" ? "dark" : "light"];
export const fonts = {
  "Onest-Regular": require("../../assets/fonts/Onest-Regular.ttf"),
  "Onest-SemiBold": require("../../assets/fonts/Onest-SemiBold.ttf"),
  "Onest-Bold": require("../../assets/fonts/Onest-Bold.ttf"),
  "Unbounded-Bold": require("../../assets/fonts/Unbounded-Bold.ttf"),
};

const voices = {
  display: { fontFamily: "Unbounded-Bold", fontSize: 27, lineHeight: 33, letterSpacing: -0.9 },
  heading: { fontFamily: "Unbounded-Bold", fontSize: 20, lineHeight: 27, letterSpacing: -0.6 },
  row: { fontFamily: "Onest-Bold", fontSize: type.label.size, lineHeight: 23 },
  body: { fontFamily: "Onest-Regular", fontSize: type.body.size, lineHeight: type.body.line },
  strong: { fontFamily: "Onest-SemiBold", fontSize: type.body.size, lineHeight: 24 },
  caption: { fontFamily: "Onest-Regular", fontSize: type.caption.size, lineHeight: type.caption.line },
} satisfies Record<string, TextStyle>;
export type Voice = keyof typeof voices;
/** Every word on the phone. Big headings grow with the reader's text size too, only not as far, so they still fit. */
export function Words({ as = "body", colour, style, ...props }: TextProps & { as?: Voice; colour?: string }) {
  const colours = useColours(), title = as === "display" || as === "heading";
  return <Text accessibilityRole={title ? "header" : undefined} maxFontSizeMultiplier={title ? 1.5 : 2.2} {...props} style={[voices[as], { color: colour ?? colours.ink }, style]} />;
}
/** Lesson writing, without the word cards. Those belong to the lessons. */
export const Rich = ({ children }: { children: string }) => <>{pieces(children).map((piece, i) => (piece.kind === "text" ? piece.text : <Text key={i} style={{ fontFamily: "Onest-Bold" }}>{piece.text}</Text>))}</>;

/** One line and one lit part. */
export function Icon({ id, size = 24, colour, lamp = bench.flow }: { id: IconId; size?: number; colour?: string; lamp?: string }) {
  const colours = useColours(), drawn: { line: number | object; lamp?: number | object } = icons[id], fill = { width: size, height: size };
  return <View style={fill} aria-hidden>
    {drawn.lamp !== undefined && <Image source={drawn.lamp as number} style={[StyleSheet.absoluteFill, fill]} tintColor={lamp} />}
    <Image source={drawn.line as number} style={[StyleSheet.absoluteFill, fill]} tintColor={colour ?? colours.ink} />
  </View>;
}
const picture = (source: number | object, size: number, style?: StyleProp<ViewStyle>) => <View style={style} aria-hidden><Image source={source as number} style={{ width: size, height: size }} resizeMode="contain" fadeDuration={0} /></View>;
export const CoursePicture = ({ picture: id, size, style }: { picture: PictureId; size: number; style?: StyleProp<ViewStyle> }) => picture(coursePictures[id] as number, size, style);
export const PartPicture = ({ part, size, style }: { part: PartId; size: number; style?: StyleProp<ViewStyle> }) => picture(partPictures[part] as number, size, style);
export const Apprentice = ({ mood, casing = "chalk", size }: { mood: "resting" | "curious"; casing?: CasingId; size: number }) => picture(apprentices[mood][casing] as number, size);

/** Something solid with a lower edge, that travels when it's pressed. */
export function Pressed({ onPress, face, edge, line, round = radius.control, deep = depth.key, disabled, selected, label, hint, role = "button", style, inside, children }: { onPress?: () => void; face: string; edge: string; line?: string; round?: number; deep?: number; disabled?: boolean; selected?: boolean; label?: string; hint?: string; role?: "button" | "link" | "tab"; style?: StyleProp<ViewStyle>; inside?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <Pressable onPress={onPress} disabled={disabled || !onPress} accessibilityRole={role} accessibilityLabel={label} accessibilityHint={hint} aria-disabled={!!disabled} aria-selected={selected} style={style}>
    {({ pressed }) => <View style={{ paddingBottom: deep }}>
      <View style={{ position: "absolute", top: deep + round / 2, left: 0, right: 0, bottom: 0, borderRadius: round, backgroundColor: edge }} />
      <View style={[{ borderRadius: round, backgroundColor: face, transform: [{ translateY: pressed ? deep - 1 : 0 }] }, line ? { borderWidth: control.borderWidth, borderColor: line } : null, inside]}>{children}</View>
    </View>}
  </Pressable>;
}
export function Key({ children, onPress, kind = "primary", icon, wide, label }: { children: string; onPress: () => void; kind?: "primary" | "secondary"; icon?: IconId; wide?: boolean; label?: string }) {
  const colours = useColours(), main = kind === "primary", colour = main ? bench.onGo : colours.ink;
  return <Pressed onPress={onPress} label={label} face={main ? bench.go : colours.surface} edge={main ? bench.goEdge : colours.casingEdge} line={main ? undefined : colours.divider} style={{ alignSelf: wide ? "stretch" : "flex-start" }}
    inside={{ minHeight: main ? 56 : 48, paddingHorizontal: 24, paddingVertical: 12, flexDirection: "row", gap: 10, alignItems: "center", justifyContent: "center" }}>
    {icon && <Icon id={icon} size={22} colour={colour} lamp={main ? "#FFA692" : bench.flow} />}<Words as="row" colour={colour} style={{ textAlign: "center", flexShrink: 1 }}>{children}</Words></Pressed>;
}
export function SquareKey({ icon, label, onPress }: { icon: IconId; label: string; onPress: () => void }) {
  const colours = useColours();
  return <Pressed onPress={onPress} label={label} face={colours.surface} edge={colours.casingEdge} round={16} deep={4} inside={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}><Icon id={icon} size={23} /></Pressed>;
}
/** A quiet way to do the smaller thing. Its touch area is as big as a key's. */
export function TextKey({ children, onPress, role = "button" }: { children: string; onPress: () => void; role?: "button" | "link" }) {
  const colours = useColours();
  return <Pressable onPress={onPress} accessibilityRole={role} style={({ pressed }) => ({ minHeight: 48, justifyContent: "center", opacity: pressed ? 0.6 : 1 })}><Words as="row" colour={colours.action} style={{ textDecorationLine: "underline" }}>{children}</Words></Pressable>;
}

export function Lamp({ state, children, colour }: { state: MachineState; children?: string; colour?: string }) {
  const colours = useColours(), ink = colour ?? colours.muted, ring = { width: 18, height: 18, borderWidth: 2.5, borderColor: ink } as const;
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
    {state === "boxed" ? <View style={[ring, { borderRadius: 5 }]} />
      : <View style={[ring, { borderRadius: 9, overflow: "hidden", backgroundColor: state === "running" ? bench.flow : "transparent" }]}>
        {state === "building" && <View style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 6.5, backgroundColor: bench.go }} />}
        {state === "drifting" && <View style={{ position: "absolute", left: 5, top: 4, width: 8, height: 3.5, borderRadius: 2, backgroundColor: bench.go, transform: [{ rotate: "-42deg" }] }} />}
      </View>}
    <Words as="caption" colour={ink} style={{ fontFamily: "Onest-Bold", flexShrink: 1 }}>{children ?? machineStateText[state].label}</Words>
  </View>;
}
/** Where somebody's got to, as marbles in a tube. */
export function StepTube({ steps, current, onField = false }: { steps: number; current: number; onField?: boolean }) {
  const colours = useColours(), line = onField ? "rgba(255,255,255,0.62)" : colours.boundary;
  return <View accessible role="progressbar" aria-label={`${current} of ${steps} done`} aria-valuemin={0} aria-valuemax={steps} aria-valuenow={current} style={{ flexDirection: "row", flexWrap: "wrap", alignSelf: "flex-start", gap: 5, padding: 6, borderRadius: 20, borderWidth: 2, borderColor: line, backgroundColor: onField ? "rgba(255,255,255,0.16)" : colours.selection }}>
    {Array.from({ length: steps }, (_, i) => <View key={i} style={{ width: 15, height: 15, borderRadius: 8, borderWidth: i > current ? 2 : 0, borderColor: line, backgroundColor: i < current ? bench.flow : i === current ? bench.go : "transparent", transform: [{ scale: i === current ? 1.2 : 1 }] }} />)}
  </View>;
}
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const colours = useColours();
  return <View style={{ paddingBottom: depth.casing }}><View style={{ position: "absolute", top: 40, left: 0, right: 0, bottom: 0, borderRadius: 28, backgroundColor: colours.casingEdge }} /><View style={[{ borderRadius: 28, padding: 20, gap: 14, backgroundColor: colours.surface }, style]}>{children}</View></View>;
}

/** A question to tap. A wrong answer says why and leaves the rest to try. */
export function Choices({ ask, choices, onFirst, onRight }: { ask: string; choices: readonly Choice[]; onFirst?: (right: boolean) => void; onRight?: () => void }) {
  const colours = useColours(), [tried, setTried] = useState<number[]>([]);
  const order = useMemo(() => optionOrder(choices.map((choice) => pieces(choice.text).map((piece) => piece.text).join("")), ask), [choices, ask]);
  const latest = tried.at(-1), solved = latest !== undefined && !!choices[latest].right;
  return <View style={{ gap: 14 }}>
    <Words as="row" style={{ fontSize: 19, lineHeight: 26 }}><Rich>{ask}</Rich></Words>
    <View style={{ gap: 11 }}>{order.map((i) => {
      const mark = tried.includes(i) ? (choices[i].right ? "right" : "wrong") : undefined, done = solved || !!mark;
      const colour = mark === "right" ? colours.success : mark === "wrong" ? colours.danger : solved ? colours.muted : colours.ink;
      return <Pressed key={i} disabled={done} selected={latest === i} label={`${pieces(choices[i].text).map((piece) => piece.text).join("")}${mark === "right" ? ". Right" : mark === "wrong" ? ". Not this one" : ""}`} onPress={() => { setTried([...tried, i]); if (!tried.length) onFirst?.(!!choices[i].right); if (choices[i].right) onRight?.(); }}
        face={mark === "right" ? colours.successSurface : mark === "wrong" ? colours.dangerSurface : colours.surface} edge={done ? "transparent" : colours.casingEdge} line={mark ? colour : colours.divider}
        inside={{ minHeight: 56, paddingHorizontal: 18, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Words as="strong" colour={colour} style={{ flex: 1 }}><Rich>{choices[i].text}</Rich></Words>{mark && <Icon id={mark === "right" ? "tick" : "close"} size={22} colour={colour} />}</Pressed>;
    })}</View>
    <View aria-live="polite">{latest !== undefined && <Words><Text style={{ fontFamily: "Onest-Bold" }}>{solved ? "Yes. " : "Not that one. "}</Text><Rich>{choices[latest].why}</Rich>{!solved && " Have another go."}</Words>}</View>
  </View>;
}

/** The red knob on its rail. It follows a finger from anywhere along the rail, and a screen reader steps it. */
export function Slider({ label, value, min, max, step, show, onChange }: { label: string; value: number; min: number; max: number; step: number; show: (value: number) => string; onChange: (value: number) => void }) {
  const colours = useColours(), knob = 38, rail = useRef<View>(null), now = useRef({ left: 0, width: 1, min, max, step, onChange });
  now.current = { ...now.current, min, max, step, onChange };
  const held = useMemo(() => {
    const follow = (x: number) => { const { left, width, min, max, step, onChange } = now.current, part = Math.min(1, Math.max(0, (x - left - knob / 2) / Math.max(1, width - knob))); onChange(Math.min(max, min + Math.round((part * (max - min)) / step) * step)); };
    return PanResponder.create({ onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => { const x = event.nativeEvent.pageX; rail.current?.measureInWindow((left, _top, width) => { now.current.left = left; now.current.width = width; follow(x); }); },
      onPanResponderMove: (event) => follow(event.nativeEvent.pageX) });
  }, []);
  const [width, setWidth] = useState(0), at = ((value - min) / (max - min)) * Math.max(0, width - knob), nudge = (by: number) => onChange(Math.min(max, Math.max(min, value + by)));
  return <View style={{ gap: 4 }}>
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}><Words as="row">{label}</Words><Words as="heading">{show(value)}</Words></View>
    <View ref={rail} {...held.panHandlers} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} accessible accessibilityRole="adjustable" accessibilityLabel={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={show(value)}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(event) => nudge((event.nativeEvent.actionName === "increment" ? 1 : -1) * step * Math.max(1, Math.round((max - min) / step / 20)))} style={{ height: 52, justifyContent: "center" }}>
      <View style={{ height: 18, borderRadius: 9, borderWidth: 2, borderColor: colours.boundary, backgroundColor: colours.selection, overflow: "hidden" }}><View style={{ width: at + knob / 2, height: "100%", backgroundColor: bench.field }} /></View>
      <View style={{ position: "absolute", left: at, top: 5, width: knob, height: knob + 4, borderRadius: 12, backgroundColor: bench.goEdge }}><View style={{ width: knob, height: knob, borderRadius: 12, borderWidth: 3, borderColor: "#FF8A73", backgroundColor: bench.go }} /></View>
    </View>
  </View>;
}
/** A number to guess before finding out. Being a long way off is half the fun, so nothing's marked wrong. */
export function Guess({ block, onAnswer }: { block: Extract<Block, { kind: "guess" }>; onAnswer?: (near: boolean) => void }) {
  const colours = useColours(), [value, setValue] = useState(block.start), [locked, setLocked] = useState(false), off = Math.abs(value - block.answer), near = off <= block.near;
  const place = (n: number) => `${((n - block.min) / (block.max - block.min)) * 100}%` as const;
  return <View style={{ gap: 14 }}>
    <Words as="row" style={{ fontSize: 19, lineHeight: 26 }}><Rich>{block.ask}</Rich></Words>
    {locked ? <>
      <View aria-hidden style={{ height: 92, justifyContent: "center", marginHorizontal: 26 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: colours.divider }} />
        {([["You", value, colours.ink, colours.surface], ["Answer", block.answer, bench.flow, bench.onFlow]] as const).map(([who, n, face, ink], i) => <View key={who} style={{ position: "absolute", left: place(n), top: i ? 46 : 8, width: 90, marginLeft: -45, alignItems: "center", flexDirection: i ? "column" : "column-reverse", gap: 3 }}><View style={{ width: 4, height: 9, borderRadius: 2, backgroundColor: i ? bench.flowEdge : face }} /><View style={{ borderRadius: 9, paddingHorizontal: 10, paddingVertical: 2, backgroundColor: face }}><Words as="caption" colour={ink} maxFontSizeMultiplier={1.2} style={{ fontFamily: "Onest-Bold" }}>{who}</Words></View></View>)}
      </View>
      <View aria-live="polite" style={{ gap: 4 }}><Words as="display">{`${block.answer.toLocaleString()} ${block.unit}`}</Words><Words>{off === 0 ? "Spot on." : near ? `You said ${value.toLocaleString()}. Very close.` : `You said ${value.toLocaleString()}.`} <Rich>{block.why}</Rich></Words></View>
    </> : <><Slider label="Your guess" value={value} min={block.min} max={block.max} step={block.step} show={(n) => `${n.toLocaleString()} ${block.unit}`} onChange={setValue} /><Key kind="secondary" wide onPress={() => { setLocked(true); onAnswer?.(near); }}>Lock it in</Key></>}
  </View>;
}
