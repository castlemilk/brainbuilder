import { redKey, redKeyInk } from "../../design/learning-theme";
import { useEffect, useMemo, useReducer, useRef } from "react";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  Platform,
} from "react-native";
import { LearningText as Text } from "../../components/LearningText";
import { useLabAppearance } from "../../design/lab-theme";
import {
  actOnProbabilityLab,
  createProbabilityLab,
  probabilityLabDetails,
  probabilityLabProgress,
  probabilityLabUnassisted,
  probabilityPredictionOptions,
  probabilityRounds,
  probabilityTotal,
  type ProbabilityColor,
  type ProbabilityLabAction,
} from "@brainbuilder/learning-model";

type Palette = ReturnType<typeof useLabAppearance>["colors"];

function CounterGroup({
  color,
  count,
  styles,
}: {
  color: ProbabilityColor;
  count: number;
  styles: ReturnType<typeof makeStyles>;
}) {
  const label = color === "teal" ? "Teal" : "Coral";
  return (
    <View
      accessible
      accessibilityLabel={`${label} counters: ${count}`}
      style={styles.counterGroup}
    >
      <Text style={styles.strong}>{label} counters</Text>
      <View style={styles.counterStrip}>
        {count ? (
          Array.from({ length: count }, (_, index) => (
            <View
              key={index}
              style={[
                styles.counter,
                color === "teal" ? styles.tealCounter : styles.coralCounter,
              ]}
              accessible={false}
            >
              <Text
                style={
                  color === "teal" ? styles.tealCounterText : styles.coralCounterText
                }
              >
                {color === "teal" ? "T" : "C"}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.meta}>None yet</Text>
        )}
      </View>
      <Text style={styles.meta}>{count}</Text>
    </View>
  );
}

function CounterAdjuster({
  color,
  count,
  disabled,
  onAction,
  styles,
}: {
  color: ProbabilityColor;
  count: number;
  disabled: boolean;
  onAction: (action: ProbabilityLabAction) => void;
  styles: ReturnType<typeof makeStyles>;
}) {
  const label = color === "teal" ? "teal" : "coral";
  return (
    <View style={styles.adjuster}>
      <CounterGroup color={color} count={count} styles={styles} />
      <View style={styles.adjusterButtons}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label} counter`}
          accessibilityState={{ disabled: disabled || count === 0 }}
          disabled={disabled || count === 0}
          onPress={() => onAction({ type: "adjust", color, delta: -1 })}
          style={({ pressed }) => [
            styles.smallAction,
            (pressed || disabled || count === 0) && { opacity: 0.5 },
          ]}
        >
          <Text style={styles.actionText}>−</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${label} counter`}
          accessibilityState={{ disabled: disabled || count === 8 }}
          disabled={disabled || count === 8}
          onPress={() => onAction({ type: "adjust", color, delta: 1 })}
          style={({ pressed }) => [
            styles.smallAction,
            (pressed || disabled || count === 8) && { opacity: 0.5 },
          ]}
        >
          <Text style={styles.actionText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function NativeProbabilityLab({
  number,
  total,
  onNext,
}: {
  number?: number;
  total?: number;
  onNext: (correct: boolean) => void;
}) {
  const [state, dispatch] = useReducer(
    actOnProbabilityLab,
    undefined,
    createProbabilityLab,
  );
  const { colors: palette, displayFont } = useLabAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(palette, displayFont, fontScale >= 1.3, fontScale), [palette, displayFont, fontScale]);
  const continued = useRef(false);
  const progress = probabilityLabProgress(state);
  const round = probabilityRounds[state.round];
  const currentTotal = probabilityTotal(state);
  const controlsDisabled = state.roundSolved || state.complete;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(state.feedback);
  }, [state.feedback]);

  function act(action: ProbabilityLabAction) {
    dispatch(action);
  }

  const action = (label: string, command: ProbabilityLabAction, disabled = false, primary = false) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => act(command)}
      style={({ pressed }) => [
        styles.action,
        primary && styles.primary,
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[styles.actionText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.stack}>
      <Text style={styles.title} accessibilityRole="header">
        {probabilityLabDetails.title}
      </Text>
      <View style={styles.between}>
        <Text style={styles.meta}>Hands-on lab</Text>
        {number && total ? (
          <Text style={styles.meta}>Game {number} of {total}</Text>
        ) : null}
      </View>
      <Text style={styles.body}>{probabilityLabDetails.instruction}</Text>
      <View style={styles.between}>
        <Text style={styles.meta}>
          Challenge {state.round + 1} of {progress.total}
        </Text>
        <Text style={styles.meta}>
          {state.hinted || state.mistakes ? "Guided practice" : "Independent practice"}
        </Text>
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Lab progress"
        accessibilityValue={{ min: 0, max: progress.total, now: progress.value }}
        style={styles.track}
      >
        <View style={[styles.fill, { width: `${(progress.value / progress.total) * 100}%` }]} />
      </View>
      <View style={styles.board}>
        <Text style={styles.heading}>{round.instruction}</Text>
        <Text style={styles.meta}>Counts are limited to 0–8.</Text>
        {state.round < 2 ? (
          <>
            <View style={styles.buildBoard}>
              <CounterAdjuster
                color="teal"
                count={state.teal}
                disabled={controlsDisabled}
                onAction={act}
                styles={styles}
              />
              <CounterAdjuster
                color="coral"
                count={state.coral}
                disabled={controlsDisabled}
                onAction={act}
                styles={styles}
              />
            </View>
            <View
              style={styles.equation}
              accessible
              accessibilityLabel={
                currentTotal
                  ? `Probability of teal: ${state.teal} out of ${currentTotal}`
                  : "Add counters to define a probability"
              }
            >
              <Text style={styles.heading}>
                {currentTotal
                  ? `P(teal) = ${state.teal} / ${currentTotal}`
                  : "Add counters to define a probability."}
              </Text>
              <Text style={styles.meta}>Teal count ÷ total count</Text>
            </View>
          </>
        ) : (
          <View style={styles.predictionBoard}>
            <View style={styles.beforeAfter}>
              <View style={styles.beforeAfterCard} accessible accessibilityLabel="Before removal: 3 teal counters and 1 coral counter">
                <Text style={styles.strong}>Before removal</Text>
                <Text style={styles.meta}>3 teal + 1 coral</Text>
                <Text style={styles.counterText}>T T T C</Text>
              </View>
              <View style={styles.beforeAfterCard} accessible accessibilityLabel="Remove one teal counter">
                <Text style={styles.strong}>Remove</Text>
                <Text style={styles.meta}>1 teal counter</Text>
                <Text style={styles.removal}>− T</Text>
              </View>
              <View style={styles.beforeAfterCard} accessible accessibilityLabel="After removal: 2 teal counters and 1 coral counter">
                <Text style={styles.strong}>After removal</Text>
                <Text style={styles.meta}>2 teal + 1 coral</Text>
                <Text style={styles.counterText}>T T C</Text>
              </View>
            </View>
            <Text style={styles.strong}>Choose the new probability of teal</Text>
            <View style={styles.options}>
              {probabilityPredictionOptions.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{
                    selected: state.prediction === option.value,
                    disabled: controlsDisabled,
                  }}
                  disabled={controlsDisabled}
                  onPress={() => act({ type: "choose", prediction: option.value })}
                  style={({ pressed }) => [
                    styles.option,
                    state.prediction === option.value && styles.selected,
                    (pressed || controlsDisabled) && { opacity: controlsDisabled ? 0.6 : 0.8 },
                  ]}
                >
                  <Text style={[styles.heading, state.prediction === option.value && styles.selectedText]}>{option.value}</Text>
                  <Text style={styles.meta}>{option.label.split(" · ")[1]}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>
      <View style={styles.feedback}>
        <Text accessibilityRole="alert" style={styles.body}>{state.feedback}</Text>
      </View>
      {!state.complete ? (
        <>
          {state.roundSolved
            ? action("Next challenge", { type: "next" }, false, true)
            : action(
                state.round < 2 ? "Check this bag" : "Check prediction",
                { type: "check" },
                false,
                true,
              )}
          {action("Show a hint", { type: "hint" }, state.hintVisible)}
          {action("Reveal solution", { type: "reveal" }, state.solutionVisible)}
          {action("Restart this challenge", { type: "reset" })}
          <Text style={styles.meta}>
            Hints, reveals, and corrected mistakes count as guided practice. Restarting keeps that history.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            {probabilityLabUnassisted(state)
              ? "You put the idea to work."
              : "Practice made the connection."}
          </Text>
          <Text style={styles.body}>{probabilityLabDetails.takeaway}</Text>
          <Text style={styles.meta}>
            {probabilityLabUnassisted(state)
              ? "Completed without hints, reveals, or corrected mistakes."
              : "This counts as guided practice. Your next review gives you another go."}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue"
            onPress={() => {
              if (continued.current) return;
              continued.current = true;
              onNext(probabilityLabUnassisted(state));
            }}
            style={({ pressed }) => [styles.action, styles.primary, pressed && { opacity: 0.8 }]}
          >
            <Text style={[styles.actionText, styles.primaryText]}>Continue</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function makeStyles(c: Palette, displayFont?: string, large = false, fontScale = 1) {
  const counterSize = 30 * Math.max(1, fontScale);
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
      fontSize: 20,
      lineHeight: 28,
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
    buildBoard: { gap: 10 },
    adjuster: {
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
      gap: 10,
    },
    counterGroup: { gap: 6 },
    counterStrip: { flexDirection: "row", flexWrap: "wrap", gap: 5, minHeight: counterSize + 2 },
    counter: {
      width: counterSize,
      height: counterSize,
      borderRadius: counterSize / 2,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
    },
    tealCounter: { backgroundColor: c.teal, borderColor: c.action },
    coralCounter: { backgroundColor: c.coral, borderColor: c.coralInk },
    tealCounterText: { color: c.tealInk, fontWeight: "800", fontSize: 12, lineHeight: 16, textAlign: "center", includeFontPadding: false },
    coralCounterText: { color: c.coralInk, fontWeight: "800", fontSize: 12, lineHeight: 16, textAlign: "center", includeFontPadding: false },
    counterText: { color: c.ink, fontWeight: "800", fontSize: 17, letterSpacing: 4 },
    adjusterButtons: { flexDirection: "row", gap: 8 },
    smallAction: {
      minHeight: touch,
      minWidth: 48,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.action,
      alignItems: "center",
      justifyContent: "center",
    },
    equation: { paddingTop: 8, gap: 4 },
    predictionBoard: { gap: 14 },
    beforeAfter: { gap: 8 },
    beforeAfterCard: {
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
      gap: 4,
    },
    removal: { color: c.coralInk, fontWeight: "800", fontSize: 17 },
    options: { gap: 8 },
    option: {
      minHeight: 58,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.boundary,
      backgroundColor: c.surface,
      gap: 2,
    },
    selected: { borderColor: c.action, backgroundColor: c.teal, borderWidth: 2 },
    selectedText: { color: c.tealInk },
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
    primary: { ...redKey },
    actionText: {
      color: c.action,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: "600",
      textAlign: "center",
    },
    primaryText: { color: redKeyInk },
    notice: {
      color: c.ink,
      backgroundColor: c.surface,
      borderRadius: 12,
      padding: 14,
      fontSize: 15,
      lineHeight: 23,
    },
  });
}
