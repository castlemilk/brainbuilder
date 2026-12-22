import { redKey, redKeyInk } from "../../design/learning-theme";
import { useReducedMotion } from "../../settings/Preferences";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LearningText as Text } from "../../components/LearningText";
import { useLabAppearance } from "../../design/lab-theme";
import {
  actOnLab,
  createLab,
  labControls,
  labDetails,
  labProgress,
  labUnassisted,
  stackRounds,
  tileColors,
  waterPhases,
  type ClassicLabId,
  type LabAction,
} from "@brainbuilder/learning-model";
export function NativeInteractiveLab({
  id,
  onNext,
}: {
  id: ClassicLabId;
  onNext: (correct: boolean) => void;
}) {
  const [state, dispatch] = useReducer(actOnLab, id, createLab);
  const { colors, displayFont } = useLabAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, displayFont, fontScale >= 1.3, fontScale), [colors, displayFont, fontScale]);
  const progress = labProgress(state);
  const detail = labDetails[id];
  const continued = useRef(false);
  const reduced = useReducedMotion();
  const motion = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(state.feedback);
    motion.stopAnimation();
    if (reduced) {
      motion.setValue(0);
      return;
    }
    motion.setValue(6);
    const animation = Animated.timing(motion, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [state.feedback, reduced, motion]);
  const action = (label: string, command: LabAction, disabled = false) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => dispatch(command)}
      style={({ pressed }) => [
        styles.action,
        (command.type === "hint" || command.type === "reset") && styles.utility,
        command.type === "next" && styles.primary,
        (pressed || disabled) && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.actionText, command.type === "next" && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.stack}>
      <Text style={styles.title} accessibilityRole="header">
        {detail.title}
      </Text>
      <Text style={styles.meta}>Hands-on lab</Text>
      <Text style={styles.body}>{detail.instruction}</Text>
      <View style={styles.between}>
        <Text style={styles.meta}>
          {state.kind === "water"
            ? `${progress.value} of 4 changes explored`
            : `Challenge ${state.round + 1} of 3`}
        </Text>
        <Text style={styles.meta}>
          {state.hinted || state.mistakes
            ? "Guided practice"
            : "Independent practice"}
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Lab progress"
        accessibilityValue={{
          min: 0,
          max: progress.total,
          now: progress.value,
        }}
        style={styles.track}
      >
        <View
          style={[
            styles.fill,
            { width: `${(progress.value / progress.total) * 100}%` },
          ]}
        />
      </View>
      <View style={styles.board}>
        {state.kind === "search" ? (
          <>
            <Text style={styles.heading}>Find {state.target}</Text>
            <Text style={styles.meta}>
              {state.high - state.low + 1} candidates remain. Swipe to see the
              full window.
            </Text>
            <ScrollView horizontal contentContainerStyle={styles.candidates}>
              {state.values.map((value, i) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`Inspect ${value}`}
                  accessibilityState={{
                    selected: state.inspected === i,
                    disabled:
                      i < state.low ||
                      i > state.high ||
                      state.roundSolved ||
                      state.complete,
                  }}
                  disabled={
                    i < state.low ||
                    i > state.high ||
                    state.roundSolved ||
                    state.complete
                  }
                  onPress={() => dispatch({ type: "inspect", index: i })}
                  style={[
                    styles.candidate,
                    state.inspected === i && styles.selected,
                    (i < state.low || i > state.high) && { opacity: 0.4 },
                  ]}
                >
                  <Text style={styles.value}>{value}</Text>
                  <Text style={styles.meta}>
                    {state.inspected === i
                      ? "Middle"
                      : i < state.low || i > state.high
                        ? "Out"
                        : "Inspect"}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : state.kind === "stack" ? (
          <>
            <Text style={styles.heading}>Make your stack match</Text>
            <Text style={styles.meta}>Both stacks are shown top first.</Text>
            <View style={styles.stackColumns}>
              <View style={styles.column}>
                <Text style={styles.strong}>Your stack</Text>
                {state.tiles.length ? (
                  state.tiles
                    .map((tile, i) => (
                      <Pressable
                        key={i}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${tile} at position ${i + 1}${i === state.tiles.length - 1 ? ", top" : ""}`}
                        disabled={state.roundSolved || state.complete}
                        onPress={() =>
                          dispatch({ type: "pick-stack", index: i })
                        }
                        style={[
                          styles.tile,
                          { borderColor: tileColors[tile] },
                        ]}
                      >
                        <Text style={styles.strong}>{tile}</Text>
                        {i === state.tiles.length - 1 && (
                          <Text style={styles.meta}>TOP</Text>
                        )}
                      </Pressable>
                    ))
                    .reverse()
                ) : (
                  <Text style={styles.meta}>Empty stack</Text>
                )}
              </View>
              <View style={styles.column}>
                <Text style={styles.strong}>Target</Text>
                {[...stackRounds[state.round].target]
                  .reverse()
                  .map((tile, i) => (
                    <View
                      key={i}
                      style={[
                        styles.tile,
                        { borderColor: tileColors[tile] },
                      ]}
                    >
                      <Text style={styles.strong}>{tile}</Text>
                    </View>
                  ))}
              </View>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.heading}>{waterPhases[state.phase]}</Text>
            <View style={styles.stack}>
              {waterPhases.map((phase, i) => (
                <View
                  key={phase}
                  style={[
                    styles.waterStep,
                    state.phase === i && styles.selected,
                  ]}
                >
                  {i < state.phase ? <Ionicons name="checkmark" size={22} color={colors.action} /> : <Text style={styles.strong}>{i + 1}</Text>}
                  <Text style={[styles.body, { flex: 1 }]}>
                    {phase}
                    {state.phase === i ? " · You are here" : ""}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
      <Animated.View
        style={[styles.feedback, { transform: [{ translateY: motion }] }]}
      >
        <Text accessibilityRole="alert" style={styles.body}>
          {state.feedback}
        </Text>
      </Animated.View>
      {state.complete ? (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            {labUnassisted(state)
              ? "You put the idea to work."
              : "Practice made the connection."}
          </Text>
          <Text style={styles.body}>{detail.takeaway}</Text>
          <Text style={styles.meta}>
            {labUnassisted(state)
              ? "Completed without hints or corrected mistakes."
              : "This counts as guided practice. Your next review gives you another go."}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue"
            style={[styles.action, styles.primary]}
            onPress={() => {
              if (continued.current) return;
              continued.current = true;
              onNext(labUnassisted(state));
            }}
          >
            <Text style={[styles.actionText, styles.primaryText]}>Continue</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.stack}>
            {labControls(state).map((control) =>
              action(control.label, control.action, control.disabled),
            )}
          </View>
          {action("Show a hint", { type: "hint" }, state.hinted)}
          {action("Restart this challenge", { type: "reset" })}
          <Text style={styles.meta}>
            Hints and corrected mistakes count as guided practice. Restarting
            keeps that history.
          </Text>
        </>
      )}
    </View>
  );
}
function makeStyles(c: ReturnType<typeof useLabAppearance>["colors"], displayFont?: string, large = false, fontScale = 1) {
  const touch = Platform.OS === "android" ? 48 : 44;
  return StyleSheet.create({
    stack: { gap: 14 },
    title: {
      fontFamily: displayFont,
      color: c.ink,
      fontSize: large ? 24 : 28,
      lineHeight: large ? 32 : 35,
      fontWeight: "700",
    },
    heading: {
      fontFamily: displayFont,
      color: c.ink,
      fontSize: 21,
      lineHeight: 29,
      fontWeight: "700",
    },
    body: { color: c.ink, fontSize: 17, lineHeight: 26 },
    meta: { color: c.muted, fontSize: 14, lineHeight: 21 },
    strong: { color: c.ink, fontSize: 16, lineHeight: 24, fontWeight: "600" },
    between: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: 8,
    },
    track: {
      height: 6,
      borderRadius: 3,
      backgroundColor: c.line,
      overflow: "hidden",
    },
    fill: { height: 6, backgroundColor: c.action },
    board: {
      padding: 16,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.soft,
      gap: 12,
    },
    candidates: { gap: 8, paddingVertical: 10 },
    candidate: {
      width: 64 * Math.max(1, fontScale),
      minHeight: 80,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: c.boundary,
      borderRadius: 12,
      backgroundColor: c.surface,
      gap: 6,
    },
    value: { color: c.ink, fontSize: 23, lineHeight: 30, fontWeight: "600" },
    selected: { backgroundColor: c.selected, borderColor: c.action, borderWidth: 2 },
    stackColumns: { flexDirection: "row", gap: 14 },
    column: { flex: 1, gap: 8 },
    tile: {
      minHeight: 56,
      borderWidth: 1,
      backgroundColor: c.surface,
      borderRadius: 8,
      padding: 10,
    },
    waterStep: {
      flexDirection: "row",
      gap: 12,
      alignItems: "center",
      backgroundColor: c.surface,
      padding: 12,
      borderRadius: 12,
    },
    feedback: {
      borderRadius: 12,
      backgroundColor: c.soft,
      padding: 16,
    },
    action: {
      minHeight: 52,
      borderWidth: 1,
      borderColor: c.action,
      padding: 13,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    utility: { minHeight: touch, borderColor: c.boundary },
    primary: { ...redKey },
    primaryText: { color: redKeyInk },
    actionText: {
      color: c.action,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: "600",
      textAlign: "center",
    },
  });
}
