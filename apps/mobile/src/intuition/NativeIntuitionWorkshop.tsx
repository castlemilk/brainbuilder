import { redKey, redKeyInk } from "../design/learning-theme";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import {
  actOnIntuition, createIntuitionState, intuitionForLesson, intuitionSelectionAmount, intuitionSummary,
  type IntuitionAction, type IntuitionTopic
} from "@brainbuilder/courseware";
import { loadNativeIntuition, saveNativeIntuition } from "./storage";

import { useLabAppearance } from "../design/lab-theme";
import { LearningText as Text } from "../components/LearningText";

/** Optional practice uses the same semantic rules as web, without changing course completion. */
export function NativeLessonIntuition({ lessonId }: { lessonId: string }) {
  const topic = intuitionForLesson(lessonId);
  return topic ? <NativeIntuitionWorkshop key={`${topic.id}:${topic.revision}`} topic={topic} /> : null;
}

export function NativeIntuitionWorkshop({ topic }: { topic: IntuitionTopic }) {
  const { colors: c, displayFont } = useLabAppearance();
  const palette = useMemo(() => ({ surface: c.surface, ink: c.ink, muted: c.muted, line: c.line, accent: c.action, selected: c.selected, help: c.soft, paper: c.paper, onAction: c.actionText, boundary: c.boundary }), [c]);
  const styles = useMemo(() => makeStyles(palette, displayFont), [palette, displayFont]);
  const [state, setState] = useState(() => createIntuitionState(topic));
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const latest = useRef(state);
  const hydrated = useRef(false);
  const readyRef = useRef(false);
  const puzzle = topic.puzzles[state.currentPuzzle];
  const summary = intuitionSummary(topic, state);
  const solved = state.roundSolved;

  useEffect(() => {
    let active = true;
    void loadNativeIntuition(topic).then(saved => {
      if (!active) return;
      latest.current = saved.state;
      setState(saved.state); setNotice(saved.notice ?? "");
      hydrated.current = true; readyRef.current = true; setReady(true);
    });
    return () => {
      active = false; readyRef.current = false;
      if (hydrated.current) void saveNativeIntuition(topic, latest.current).catch(() => {});
    };
  }, [topic]);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      void saveNativeIntuition(topic, state).catch(() => setNotice("Progress stays available in this visit. Device storage is unavailable; check free space before closing the app."));
    }, 250);
    return () => clearTimeout(timer);
  }, [state, ready, topic]);

  function act(action: IntuitionAction) {
    if (!readyRef.current) return;
    // Commit rules immediately: rapid presses never evaluate an obsolete render.
    const previous = latest.current;
    const next = actOnIntuition(topic, previous, action);
    if (next === previous) return;
    latest.current = next; setState(next);
    if (next.currentPuzzle !== previous.currentPuzzle) {
      const upcoming = topic.puzzles[next.currentPuzzle];
      AccessibilityInfo.announceForAccessibility(`Stage ${next.currentPuzzle + 1}: ${upcoming.title}. ${upcoming.prompt}`);
    } else if (next.feedback && (action.type === "check" || next.feedback !== previous.feedback)) AccessibilityInfo.announceForAccessibility(next.feedback);
  }
  const button = (label: string, onPress: () => void, options: { disabled?: boolean; selected?: boolean; primary?: boolean; accessibilityLabel?: string } = {}) => <Pressable key={label} accessibilityRole="button" accessibilityLabel={options.accessibilityLabel ?? label} accessibilityState={{ disabled: !!options.disabled, selected: !!options.selected }} disabled={options.disabled} onPress={onPress} style={({ pressed }) => [styles.button, options.selected && styles.selected, options.primary && styles.primary, options.disabled && styles.disabled, pressed && styles.pressed]}><Text style={[styles.buttonText, options.primary && { color: redKeyInk }]}>{label}</Text></Pressable>;

  return <View style={styles.panel}>
    <Text accessibilityRole="header" style={styles.title}>{topic.title}</Text>
    <Text style={styles.body}>{topic.eli5}</Text>
    <Text accessibilityRole="header" style={styles.heading}>Connect it to the algorithm</Text>
    <Text style={styles.body}>{topic.bridge}</Text>
    <Text style={styles.caption}>Where the analogy stops: {topic.analogyLimit}</Text>
    {button(open ? "Close intuition game" : "Play intuition game", () => setOpen(value => !value), { accessibilityLabel: `${open ? "Close" : "Play"} ${topic.title} intuition game` })}
    {open ? !ready ? <Text style={styles.body}>Loading your game progress…</Text> : <>
      <Text style={styles.body}>{topic.objective}</Text>
      <Text style={styles.caption}>Optional practice. Lesson checks and coding exercises record their own completion.</Text>
      <Text style={styles.caption}>{summary.completed}/{summary.total} stages solved · {summary.firstTry} first tries without help{summary.assisted ? " · help used" : ""}</Text>
      {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
      <View style={styles.actions}>{topic.puzzles.map((item, index) => button(`${index + 1}. ${item.title}`, () => act({ type: "select-puzzle", index }), { selected: state.currentPuzzle === index, disabled: index > 0 && !state.solved[index - 1], accessibilityLabel: `Open intuition stage ${index + 1}: ${item.title}` }))}</View>
      <Text accessibilityRole="header" style={styles.heading}>{puzzle.title}</Text>
      <Text style={styles.body}>{puzzle.prompt}</Text>
      <Text style={styles.caption}>{puzzle.board.caption}</Text>
      <Text style={styles.caption}>{puzzle.selection === "single" ? "Choose one tile." : "Select tiles to build your answer. Tap a selected tile to remove it."}</Text>
      <View style={styles.tiles}>{puzzle.board.tiles.map(tile => {
        const selected = state.selected.includes(tile.id);
        return <Pressable key={tile.id} accessibilityRole="button" accessibilityLabel={`${tile.label}${tile.detail ? `. ${tile.detail}` : ""}${tile.amount !== undefined ? `. Amount: ${tile.amount}` : ""}`} accessibilityState={{ selected, disabled: solved }} disabled={solved} onPress={() => act({ type: "toggle", id: tile.id })} style={({ pressed }) => [styles.tile, selected && styles.selected, solved && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.tileTitle}>{selected ? "✓ " : ""}{tile.label}</Text>
          {tile.detail ? <Text style={styles.caption}>{tile.detail}</Text> : null}
          {tile.amount !== undefined ? <Text style={styles.caption}>Amount: {tile.amount}</Text> : null}
        </Pressable>;
      })}</View>
      {puzzle.board.edges?.length ? <View><Text accessibilityRole="header" style={styles.heading}>Board connections</Text>{puzzle.board.edges.map((edge, index) => {
        const from = puzzle.board.tiles.find(tile => tile.id === edge.from)?.label ?? edge.from;
        const to = puzzle.board.tiles.find(tile => tile.id === edge.to)?.label ?? edge.to;
        return <Text key={`${edge.from}-${edge.to}-${index}`} style={styles.caption}>{from} → {to}{edge.label ? ` (${edge.label})` : ""}.</Text>;
      })}</View> : null}
      {puzzle.metrics ? <Text style={styles.body}>{puzzle.metrics.label}: {intuitionSelectionAmount(topic, state)} · {puzzle.metrics.targetLabel ?? "Target"}: {puzzle.metrics.target}</Text> : null}
      <Text style={styles.caption}>{state.attempts[state.currentPuzzle]} checked attempts · {state.hintsUsed[state.currentPuzzle] ? "hint used" : "no hint used"}{state.revealed[state.currentPuzzle] ? " · solution revealed" : ""}</Text>
      {state.feedback ? <Text accessibilityLiveRegion="polite" style={styles.feedback}>{state.feedback}</Text> : null}
      <View style={styles.actions}>
        {button("Check selection", () => act({ type: "check" }), { disabled: solved || state.selected.length === 0, primary: true })}
        {button("Show a hint", () => act({ type: "hint" }), { disabled: solved || state.hintsUsed[state.currentPuzzle] })}
        {button("Show worked answer", () => act({ type: "reveal" }), { disabled: solved || state.revealed[state.currentPuzzle] })}
        {button("Reset stage", () => act({ type: "reset" }))}
      </View>
      {state.hintsUsed[state.currentPuzzle] ? <View style={styles.help}><Text accessibilityRole="header" style={styles.heading}>Hint</Text><Text style={styles.body}>{puzzle.hint}</Text></View> : null}
      {state.revealed[state.currentPuzzle] || solved ? <View style={styles.help}><Text accessibilityRole="header" style={styles.heading}>Why it works</Text><Text style={styles.body}>{puzzle.explanation}</Text></View> : null}
      {state.currentPuzzle < topic.puzzles.length - 1 ? button("Next intuition stage", () => act({ type: "next" }), { disabled: !state.solved[state.currentPuzzle], primary: true }) : summary.complete ? <View style={styles.help}><Text accessibilityRole="header" style={styles.heading}>Intuition game complete</Text><Text style={styles.body}>{topic.takeaway}</Text></View> : null}
    </> : null}
  </View>;
}

function makeStyles(palette: { surface: string; ink: string; muted: string; line: string; accent: string; selected: string; help: string; paper: string; onAction: string; boundary: string }, displayFont?: string) {
  return StyleSheet.create({
    panel: { paddingVertical: 24, borderTopWidth: 1, borderColor: palette.line, gap: 12 },
    kicker: { color: palette.accent, fontSize: 12, fontWeight: "800", letterSpacing: 1.1 },
    title: { color: palette.ink, fontFamily: displayFont, fontSize: 24, lineHeight: 30, fontWeight: "600" },
    heading: { color: palette.ink, fontSize: 18, fontWeight: "700" },
    body: { color: palette.ink, fontSize: 16, lineHeight: 24 },
    caption: { color: palette.muted, fontSize: 14, lineHeight: 21 },
    actions: { gap: 8 },
    button: { minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: palette.boundary, paddingHorizontal: 14, paddingVertical: 12, justifyContent: "center", backgroundColor: palette.surface },
    buttonText: { color: palette.accent, fontSize: 16, fontWeight: "700" },
    primary: { minHeight: 52, ...redKey },
    selected: { backgroundColor: palette.selected, borderColor: palette.accent, borderWidth: 2 },
    disabled: { opacity: 0.55 },
    pressed: { opacity: 0.75 },
    tiles: { gap: 8 },
    tile: { minHeight: 48, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: palette.line, gap: 5, backgroundColor: palette.surface },
    tileTitle: { color: palette.ink, fontSize: 16, lineHeight: 23, fontWeight: "700" },
    feedback: { color: palette.ink, fontSize: 16, lineHeight: 24, fontWeight: "600" },
    help: { gap: 8, padding: 14, borderRadius: 10, backgroundColor: palette.help },
    notice: { color: palette.ink, fontSize: 14, lineHeight: 21, backgroundColor: palette.help, padding: 12, borderRadius: 10 }
  });
}
