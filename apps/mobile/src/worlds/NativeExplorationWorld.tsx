import { useEffect, useMemo, useReducer, useState } from "react";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  Platform,
} from "react-native";
import {
  actOnWorld,
  createWorld,
  explorationWorlds,
  getWorldDefinition,
  worldConnections,
  worldView,
  type WorldAction,
  type WorldId,
  type WorldState,
} from "@brainbuilder/learning-model";
import { Ionicons } from "@expo/vector-icons";
import { LearningText as Text } from "../components/LearningText";
import { useLabAppearance } from "../design/lab-theme";
import { LearningArtwork } from "../components/LearningArtwork";

type Palette = ReturnType<typeof useLabAppearance>["colors"];

function actionFromId(id: string): WorldAction {
  if (id === "hint" || id === "reset" || id === "next") return { type: id };
  return { type: "perform", actionId: id };
}

function WorldMap({
  state,
  styles,
  onSelect,
}: {
  state: WorldState;
  styles: ReturnType<typeof makeStyles>;
  onSelect: (stationId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const definition = getWorldDefinition(state.worldId);
  if (!definition) return null;
  const current = state.route[state.route.length - 1];
  return (
    <View style={styles.mapSection}>
      <Text style={styles.sectionTitle}>Map view</Text>
      <Text style={styles.meta}>
        Tap a station to inspect it. “Here” marks your current location.
      </Text>
      <View style={styles.map}>
        {definition.stations.map((station) => {
          const selected = state.selected === station.id;
          const location = current === station.id;
          return (
            <Pressable
              key={station.id}
              accessibilityRole="button"
              accessibilityLabel={`Map node ${station.label}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(station.id)}
              style={({ pressed }) => [
                styles.mapNode,
                state.route.includes(station.id) && styles.mapNodeOnRoute,
                selected && styles.mapNodeSelected,
                location && styles.mapNodeCurrent,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.mapNodeText, selected && styles.mapNodeTextSelected]}
              >
                {station.label}
              </Text>
              <Text style={styles.mapNodeMeta}>
                {location ? "Here" : state.route.includes(station.id) ? "Route" : "Inspect"}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={styles.secondaryAction}>
        <Text style={styles.secondaryActionText}>{expanded ? "Hide station guide" : "Show station guide"}</Text>
      </Pressable>
      {expanded ? <View style={styles.stationList}>
        {definition.stations.map((station) => {
          const selected = state.selected === station.id;
          const location = current === station.id;
          return (
            <Pressable
              key={station.id}
              accessibilityRole="button"
              accessibilityLabel={`Select ${station.label}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(station.id)}
              style={({ pressed }) => [
                styles.stationRow,
                selected && styles.stationRowSelected,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.stationRowCopy}>
                <Text style={styles.strong}>
                  {station.label}
                  {location ? " · current" : ""}
                </Text>
                <Text style={styles.meta}>{station.description}</Text>
              </View>
            </Pressable>
          );
        })}
      </View> : null}
    </View>
  );
}

function RouteReadout({
  state,
  styles,
}: {
  state: WorldState;
  styles: ReturnType<typeof makeStyles>;
}) {
  const definition = getWorldDefinition(state.worldId);
  if (!definition) return null;
  const labels = new Map(definition.stations.map((station) => [station.id, station.label]));
  const edges = worldConnections(state);
  return (
    <View style={styles.routePanel}>
      <Text style={styles.sectionTitle}>Current route</Text>
      <Text style={styles.routeText}>
        {state.route.map((stationId) => labels.get(stationId) ?? stationId).join("  →  ")}
      </Text>
      <Text style={styles.meta}>
        {state.worldId === "network"
          ? "Bridge costs are added exactly; a closed bridge cannot be used."
          : "A route shows one modeled pathway; water can also enter storage or move elsewhere."}
      </Text>
      {state.worldId === "network" ? (
        <>
          <Text style={[styles.sectionTitle, styles.connectionsHeading]}>Bridge costs</Text>
          <View style={styles.connectionList}>
            {edges.map((edge) => (
              <Text key={`${edge.from}-${edge.to}`} style={styles.connectionText}>
                {labels.get(edge.from) ?? edge.from} ↔ {labels.get(edge.to) ?? edge.to} · {edge.cost}
                {edge.blocked ? " · closed" : ""}
              </Text>
            ))}
          </View>
        </>
      ) : (
        <Text style={styles.meta}>
          Process names and explanations appear in the action choices above; the
          arrows here show the currently modeled pathway.
        </Text>
      )}
    </View>
  );
}

function ExplorationWorldSession({
  worldId,
  onBack,
}: {
  worldId: WorldId;
  onBack?: () => void;
}) {
  const [state, dispatch] = useReducer(actOnWorld, worldId, createWorld);
  const [aboutOpen, setAboutOpen] = useState(false);
  const { colors, displayFont } = useLabAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, displayFont, fontScale >= 1.3), [colors, displayFont, fontScale]);
  const definition = getWorldDefinition(worldId);
  const view = worldView(state);
  const selected = definition?.stations.find((station) => station.id === state.selected);
  const current = state.route.at(-1);
  const selectedTravel = worldId === "network" && !state.complete && !view.missionComplete
    ? view.actions.find((action) => action.id === `travel-${state.selected}` && !action.disabled)
    : undefined;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(state.feedback);
  }, [state.feedback]);

  if (!definition) return null;

  return (
    <View style={styles.stack}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="All worlds"
          onPress={onBack}
          style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.action} /><Text style={styles.secondaryActionText}>All worlds</Text>
        </Pressable>
      ) : null}
      <Text accessibilityRole="header" style={styles.title}>
        {definition.title}
      </Text>
      <Text style={styles.meta}>{definition.subject} · Exploration world</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="About this world" accessibilityState={{ expanded: aboutOpen }} onPress={() => setAboutOpen(open => !open)} style={styles.aboutAction}><Text style={styles.aboutText}>About this world</Text><Ionicons name={aboutOpen ? "chevron-up" : "chevron-down"} size={18} color={colors.action} /></Pressable>
      {aboutOpen ? <Text style={styles.body}>{definition.objective}</Text> : null}
      <Text accessibilityRole="header" style={styles.challenge}>{view.challenge.replace(/^Mission \d+:\s*/, "")}</Text>
      <View style={styles.missionLine}>
        <Text style={styles.meta}>Mission {state.mission + 1} of 2</Text>
        <Text style={styles.meta}>
          {state.helped || state.mistakes ? "Guided practice" : "Independent practice"}
        </Text>
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Mission progress"
        accessibilityValue={{ min: 0, max: view.total, now: view.progress }}
        style={styles.track}
      >
        <View
          style={[
            styles.fill,
            { width: `${view.total ? Math.min(100, (view.progress / view.total) * 100) : 0}%` },
          ]}
        />
      </View>
      <WorldMap
        state={state}
        styles={styles}
        onSelect={(stationId) => dispatch({ type: "select", stationId })}
      />
      <View style={styles.inspection}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Inspecting {selected?.label}</Text>
        <Text style={styles.body}>{selected?.description}</Text>
        {selectedTravel ? (
          <Pressable accessibilityRole="button" accessibilityLabel={selectedTravel.label}
            onPress={() => dispatch(actionFromId(selectedTravel.id))} style={[styles.primaryAction, styles.modelAction]}>
            <Text style={styles.primaryActionText}>{selectedTravel.label}</Text>
          </Pressable>
        ) : worldId === "network" && !state.complete && !view.missionComplete ? (
          <Text style={styles.meta}>{current === state.selected
            ? "Your packet is here. Select a connected station to travel."
            : "No open bridge connects your current station to this destination."}</Text>
        ) : null}
      </View>
      <View style={styles.readout}>
        <Text style={styles.sectionTitle}>What the model says</Text>
        <Text style={styles.body}>{view.readout}</Text>
      </View>
      <View
        accessible
        accessibilityRole="alert"
        style={styles.feedback}
      >
        <Text style={styles.body}>
          {state.feedback}
        </Text>
      </View>
      {state.complete ? (
        <View style={styles.completion}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            World complete
          </Text>
          <Text style={styles.body}>{view.takeaway}</Text>
          <Text style={styles.meta}>
            {state.helped || state.mistakes
              ? "You completed guided practice."
              : "You completed both missions independently."}
          </Text>
        </View>
      ) : (
        <View style={styles.actions}>
          {view.actions.filter((action) => action.id !== selectedTravel?.id).map((action) => {
            const disabled = Boolean(action.disabled);
            return (
              <Pressable
                key={action.id}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => dispatch(actionFromId(action.id))}
                style={({ pressed }) => [
                  styles.primaryAction,
                  (action.id === "hint" || action.id === "reset") && styles.utilityAction,
                  disabled && styles.disabledAction,
                  pressed && !disabled && styles.pressed,
                ]}
              >
                <Text style={[styles.primaryActionText, (action.id === "hint" || action.id === "reset") && styles.utilityText]}>{action.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <RouteReadout state={state} styles={styles} />
    </View>
  );
}

/** Native semantic adapter for the same reducer used by the web world. */
export function NativeExplorationWorld({
  worldId,
  onBack,
}: {
  worldId: WorldId;
  onBack?: () => void;
}) {
  return <ExplorationWorldSession key={worldId} worldId={worldId} onBack={onBack} />;
}

export function NativeWorldsGallery({
  onSelect,
}: {
  onSelect: (worldId: WorldId) => void;
}) {
  const { colors, displayFont } = useLabAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, displayFont, fontScale >= 1.3), [colors, displayFont, fontScale]);
  return (
    <View style={styles.stack}>
      <Text accessibilityRole="header" style={styles.title}>
        Explore a world
      </Text>
      <Text style={styles.body}>
        Make the concept move: trace water pathways or weigh bridges on a route.
      </Text>
      {explorationWorlds.map((world) => (
        <Pressable
          key={world.id}
          accessibilityRole="button"
          accessibilityLabel={`Explore ${world.title}`}
          onPress={() => onSelect(world.id)}
          style={({ pressed }) => [styles.galleryCard, pressed && styles.pressed]}
        >
          <LearningArtwork art={world.artwork} thumbnail />
          <View style={styles.galleryCopy}>
            <Text style={styles.eyebrow}>{world.subject}</Text>
            <Text style={styles.cardTitle}>{world.title}</Text>
            <Text style={styles.meta}>{world.summary}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function makeStyles(colors: Palette, displayFont?: string, large = false) {
  const touch = Platform.OS === "android" ? 48 : 44;
  // React Native applies the user’s preferred text size automatically.
  const scale = 1;
  return StyleSheet.create({
    stack: { gap: 18, width: "100%", maxWidth: 1080, alignSelf: "center" },
    inspection: { gap: 10, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
    artwork: { maxHeight: 84 },
    eyebrow: {
      color: colors.muted,
      fontSize: 13 * scale,
      lineHeight: 19 * scale,
      fontWeight: "700",
      textTransform: "uppercase",
    },
    title: {
      color: colors.ink,
      fontFamily: displayFont,
      fontSize: (large ? 24 : 32) * scale,
      fontWeight: "700",
      lineHeight: (large ? 32 : 39) * scale,
    },
    cardTitle: {
      color: colors.ink,
      fontSize: 20 * scale,
      fontWeight: "700",
      lineHeight: 26 * scale,
    },
    sectionTitle: {
      color: colors.ink,
      fontFamily: displayFont,
      fontSize: 24 * scale,
      fontWeight: "700",
      lineHeight: 31 * scale,
    },
    challenge: {
      fontFamily: displayFont, fontWeight: "700",
      color: colors.ink,
      backgroundColor: colors.soft,
      borderRadius: 14,
      padding: 14,
      fontSize: 23 * scale,
      lineHeight: 31 * scale,
    },
    body: { color: colors.ink, fontSize: 17 * scale, lineHeight: 26 * scale },
    meta: { color: colors.muted, fontSize: 14 * scale, lineHeight: 21 * scale },
    strong: {
      color: colors.ink,
      fontSize: 16 * scale,
      lineHeight: 23 * scale,
      fontWeight: "700",
    },
    missionLine: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: 8,
    },
    track: {
      height: 5,
      borderRadius: 4,
      backgroundColor: colors.line,
      overflow: "hidden",
    },
    fill: { height: 5, backgroundColor: colors.action },
    readout: {
      gap: 8,
      padding: 14,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    mapSection: { gap: 10 },
    map: {
      flexDirection: large ? "column" : "row",
      flexWrap: "wrap",
      gap: 8,
      padding: 10,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.soft,
      overflow: "hidden",
    },
    mapNode: {
      flexGrow: large ? 0 : 1,
      flexBasis: large ? "auto" : "45%",
      width: large ? "100%" : undefined,
      minWidth: 112,
      minHeight: 72,
      paddingHorizontal: 8,
      paddingVertical: 7,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.boundary,
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
    },
    mapNodeSelected: { borderColor: colors.action, borderWidth: 2, backgroundColor: colors.selected },
    mapNodeOnRoute: { borderColor: colors.action },
    mapNodeCurrent: { borderColor: colors.action },
    mapNodeText: { color: colors.ink, fontSize: 16 * scale, lineHeight: 23 * scale, fontWeight: "600", textAlign: "center" },
    mapNodeTextSelected: { color: colors.selectedText },
    mapNodeMeta: { color: colors.muted, fontSize: 13 * scale, lineHeight: 20 * scale },
    stationList: { gap: 8 },
    stationRow: {
      minHeight: 56,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.boundary,
      backgroundColor: colors.surface,
    },
    stationRowSelected: { borderColor: colors.action, backgroundColor: colors.selected },
    stationRowCopy: { gap: 2 },
    routePanel: {
      gap: 9,
      padding: 14,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    routeText: { color: colors.ink, fontSize: 16 * scale, lineHeight: 25 * scale, fontWeight: "700" },
    connectionsHeading: { marginTop: 5 },
    connectionList: { gap: 4 },
    connectionText: { color: colors.muted, fontSize: 14 * scale, lineHeight: 21 * scale },
    feedback: { borderRadius: 12, backgroundColor: colors.soft, padding: 16 },
    feedbackError: { borderLeftColor: colors.errorText, backgroundColor: colors.error },
    feedbackErrorText: { color: colors.errorText },
    completion: { gap: 8, padding: 16, borderRadius: 18, backgroundColor: colors.selected, borderWidth: 1, borderColor: colors.action },
    actions: { gap: 10 },
    primaryAction: {
      minHeight: 52,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.action,
      backgroundColor: colors.action,
      alignItems: "center",
      justifyContent: "center",
    },
    primaryActionText: { color: colors.actionText, fontSize: 16 * scale, lineHeight: 23 * scale, fontWeight: "700", textAlign: "center" },
    aboutAction: { minHeight: touch, flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "flex-start" },
    aboutText: { color: colors.action, fontSize: 16, lineHeight: 24, fontWeight: "600" },
    modelAction: { minHeight: 52 },
    utilityAction: { minHeight: touch, backgroundColor: "transparent", borderColor: colors.boundary },
    utilityText: { color: colors.action },
    secondaryAction: {
      flexDirection: "row", gap: 8,
      minHeight: touch,
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.boundary,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "flex-start",
    },
    secondaryActionText: { color: colors.ink, fontSize: 16 * scale, lineHeight: 23 * scale, fontWeight: "700" },
    disabledAction: { opacity: 0.5 },
    galleryCard: {
      minHeight: 96,
      padding: 14,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      flexDirection: "row",
      gap: 12,
      alignItems: "center",
    },
    galleryCopy: { flex: 1, gap: 3 },
    pressed: { opacity: 0.72 },
  });
}
