import { useEffect, useReducer, useRef, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  actOnIslandLinks, createIslandLinks, createParcelHunt, createShelf, islandLinksView,
  parcelTurn, quickGames, shelfColours, shelfOptions, shelfTurn, type QuickGameId,
} from "@brainbuilder/learning-model";
import { LearningText as Text } from "../components/LearningText";
import { Button, learningStyles } from "../design/components";
import { useLearningAppearance } from "../design/learning-theme";
import { useReducedMotion } from "../settings/Preferences";
import { IslandBoard } from "./IslandBoard";
import { Can, Mark, Parcel, Pattern } from "./Pieces";

type Navigation = { onBack: () => void; onTop: () => void };
type GameProps = Navigation & { game: Exclude<QuickGameId, "fort"> };

export function NativeQuickGame(props: GameProps) {
  switch (props.game) {
    case "shelf": return <ShelfGame {...props} />;
    case "parcels": return <ParcelGame {...props} />;
    case "islands": return <IslandGame {...props} />;
  }
}

function Frame({ game, view, children, send, onBack, onTop }: GameProps & {
  view: { round: number; prompt: string; status: string; feedback: string; outcome: "idle" | "hint" | "good" | "error" | "won" };
  children: ReactNode;
  send: (action: { type: "reset" } | { type: "hint" } | { type: "next" }) => void;
}) {
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const s = learningStyles(theme, displayFont, fontScale);
  const { round, status, prompt, feedback, outcome } = view;
  const won = outcome === "won";
  const error = outcome === "error";
  const icon = { won: "checkmark-circle", good: "checkmark", error: "alert-circle", hint: "bulb-outline", idle: "information-circle-outline" } as const;
  const colour = error ? theme.danger : won ? theme.success : theme.ink;
  useEffect(() => {
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(feedback);
  }, [feedback]);
  return <View style={styles.game}>
    <View style={styles.row}>
      <Button label="Back to Play" variant="quiet" direction="back" onPress={onBack} />
      <Text style={[s.note, styles.caption]}>Round {round + 1} of 3</Text>
    </View>
    <View style={styles.row}>
      <Text accessibilityRole="header" style={s.title}>{quickGames.find(item => item.id === game)?.title}</Text>
      <Text style={[s.note, styles.caption]}>{status}</Text>
    </View>
    <Text style={s.strong}>{prompt}</Text>
    {children}
    <View style={[styles.feedback, { backgroundColor: error ? theme.dangerSurface : won ? theme.successSurface : theme.surface }]}>
      <Ionicons name={icon[outcome]} color={colour} size={22} accessible={false} />
      <Text accessibilityLiveRegion="polite" style={[s.body, { color: colour }]}>{feedback}</Text>
    </View>
    {won ? <Button label={round === 2 ? "Play again" : "Next round"} direction="forward"
      onPress={() => { send({ type: "next" }); onTop(); }} /> :
      <View style={styles.row}>
        <Button label="Hint" variant="quiet" onPress={() => send({ type: "hint" })} />
        <Button label="Reset" variant="quiet" onPress={() => send({ type: "reset" })} />
      </View>}
  </View>;
}

function IslandGame(props: GameProps) {
  const [state, send] = useReducer(actOnIslandLinks, 0, createIslandLinks);
  const view = islandLinksView(state);
  return <Frame {...props} view={view} send={send}>
    <IslandBoard view={view} errorId={state.outcome === "error" ? state.selected : undefined}
      build={id => send({ type: "build", id })} />
  </Frame>;
}

function ParcelGame(props: GameProps) {
  const [view, send] = useReducer(parcelTurn, 0, createParcelHunt);
  const { theme } = useLearningAppearance();
  const { width, fontScale } = useWindowDimensions();
  const s = learningStyles(theme);
  const count = view.parcels.length;
  const available = Math.min(600, width - (width >= 768 ? 148 : 40));
  const minimum = Math.max(48, 36 * fontScale);
  const fits = Math.max(1, Math.floor((available + 4) / (minimum + 4)));
  const columns = Math.ceil(count / Math.ceil(count / fits));
  const slotWidth = Math.min(90 * fontScale, (available + 4) / columns - 4);
  return <Frame {...props} view={view} send={send}>
    <View style={styles.parcels}>
      {view.parcels.map((item, index) => {
        const disabled = item.state !== "closed" || view.outcome === "won";
        return <Pressable key={index} accessibilityRole="button" accessibilityLabel={item.label}
          disabled={disabled} accessibilityState={{ disabled }} onPress={() => send({ type: "open", index })}
          style={({ pressed }) => [styles.slot, { width: slotWidth }, pressed && s.pressed]}>
          <Parcel order={item.order} excluded={item.state === "excluded"} found={item.state === "found"} />
          <Text style={[s.note, styles.caption]}>{index + 1}</Text>
        </Pressable>;
      })}
    </View>
    {view.allowMissing && view.outcome !== "won" &&
      <Button label="Order is missing" variant="secondary" onPress={() => send({ type: "missing" })} />}
  </Frame>;
}

function Options<T extends string>({ name, values, value, select, sample }: {
  name: string; values: readonly T[]; value: T; select: (value: T) => void; sample: (value: T) => ReactNode;
}) {
  const { theme } = useLearningAppearance();
  const s = learningStyles(theme);
  const { width, fontScale } = useWindowDimensions();
  // Leave room for the widest label and the 8-point gaps. Always wrap four choices in pairs.
  const capacity = (Math.min(width - 40, 600) + 8) / (72 * fontScale + 8);
  const flexBasis = capacity >= 4 ? "22%" : capacity >= 2 ? "46%" : "100%";
  return <View style={{ gap: 4 }}>
    <Text style={[s.note, styles.caption]}>{name}</Text>
    <View style={s.wrap} accessibilityRole="toolbar" accessibilityLabel={name}>
      {values.map(option => {
        const label = option[0].toUpperCase() + option.slice(1);
        const selected = value === option;
        return <Pressable key={option} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}
          onPress={() => select(option)} style={({ pressed }) => [s.control, styles.option, { flexBasis }, selected && s.selected, pressed && s.pressed]}>
          <View style={styles.sample}>{sample(option)}</View>
          {selected && <Ionicons name="checkmark" size={14} color={theme.action} style={styles.tick} />}
          <Text style={[s.link, styles.caption, selected && { fontWeight: "600" }]}>{label}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}

function ShelfGame(props: GameProps) {
  const [view, send] = useReducer(shelfTurn, 0, createShelf);
  const { width } = useWindowDimensions();
  const { theme } = useLearningAppearance();
  const s = learningStyles(theme);
  const mine = view.cans[1];
  const canWidth = Math.min(88, (width - 80) * .25);
  const lift = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || view.recognition) { lift.setValue(0); return; }
    lift.setValue(-6);
    const animation = Animated.timing(lift, { toValue: 0, duration: 180, useNativeDriver: Platform.OS !== "web" });
    animation.start();
    return () => animation.stop();
  }, [mine, reduced, lift, view.recognition]);
  return <Frame {...props} view={view} send={send}>
    <View style={[styles.shelf, { backgroundColor: theme.surface }]}>
      {view.cans.map((can, index) => {
        if (view.recognition) {
          const label = `Can ${index + 1}`;
          return <Pressable key={label} accessibilityRole="button"
            accessibilityLabel={`${label}, ${can.colour}, ${can.mark}, ${can.pattern}`}
            onPress={() => send({ type: "identify", index })}
            style={({ pressed }) => [styles.product, pressed && s.pressed]}>
            <Can can={can} width={canWidth} />
            <Text style={[s.strong, { color: theme.action, textAlign: "center", textDecorationLine: "underline" }]}>{label}</Text>
          </Pressable>;
        }
        const yours = index === 1;
        const colour = view.monochrome ? "grey" : can.colour;
        return <View key={can.name} accessible accessibilityRole="image"
          accessibilityLabel={`${can.name}${yours ? ", yours" : ""}, ${colour}, ${can.mark}, ${can.pattern}`}
          style={styles.product}>
          <Animated.View style={yours && { transform: [{ translateY: lift }] }}>
            <Can can={can} monochrome={view.monochrome} width={canWidth} />
          </Animated.View>
          <Text style={[s.strong, { color: yours ? theme.action : theme.ink }]}>{can.name}</Text>
          {view.controls.includes("colour") && <Text style={[s.note, styles.caption]}>{can.colour}</Text>}
          {yours && <Text style={[s.note, styles.caption, { color: theme.action }]}>Yours</Text>}
        </View>;
      })}
    </View>
    {!view.recognition && view.outcome !== "won" && <>
      {view.controls.includes("colour") && <Options name="Colour" values={shelfOptions.colour} value={mine.colour}
        sample={colour => <View style={[styles.swatch, { backgroundColor: shelfColours[colour] }]} />}
        select={value => send({ type: "colour", value })} />}
      {view.controls.includes("mark") && <Options name="Symbol" values={shelfOptions.mark} value={mine.mark}
        sample={mark => <Mark mark={mark} size={20} ink={theme.ink} />}
        select={value => send({ type: "mark", value })} />}
      {view.controls.includes("pattern") && <Options name="Pattern" values={shelfOptions.pattern} value={mine.pattern}
        sample={pattern => <View style={[styles.band, { backgroundColor: shelfColours[mine.colour] }]}><Pattern pattern={pattern} width={32} /></View>}
        select={value => send({ type: "pattern", value })} />}
      <Button label="Test design" onPress={() => send({ type: "check" })} />
    </>}
  </Frame>;
}

const styles = StyleSheet.create({
  game: { width: "100%", maxWidth: 600, alignSelf: "center", gap: 12 },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", gap: 8 },
  caption: { marginTop: 0, textAlign: "center" },
  feedback: { flexDirection: "row", padding: 12, alignItems: "flex-start", gap: 8, borderRadius: 12 },
  parcels: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 4, rowGap: 12, paddingVertical: 16 },
  slot: { gap: 4, alignItems: "center", minHeight: 48 },
  shelf: { flexDirection: "row", paddingVertical: 16, paddingHorizontal: 8, borderRadius: 16 },
  product: { flex: 1, alignItems: "center", gap: 4 },
  option: { flexGrow: 1, paddingHorizontal: 4, paddingVertical: 8, gap: 4, alignItems: "center" },
  sample: { height: 20, alignItems: "center", justifyContent: "center" },
  tick: { position: "absolute", top: 4, right: 4 },
  swatch: { width: 20, height: 20, borderRadius: 10 },
  band: { width: 32, height: 16, borderRadius: 3, overflow: "hidden", flexDirection: "row", alignItems: "center", justifyContent: "space-evenly" },
});
