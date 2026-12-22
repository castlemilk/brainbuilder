import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, Pressable, View, StyleSheet, useWindowDimensions } from "react-native";
import { explorationWorlds, quickGames, type LearningHome, type QuickGameId, type WorldId } from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { LearningText as Text } from "../components/LearningText";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { NativeCodingLaunch } from "./NativeCodingPractice";

const gameArt = {
  shelf: require("../../assets/learning-art/game-shelf.png"),
  parcels: require("../../assets/learning-art/game-parcels.png"),
  islands: require("../../assets/learning-art/game-islands.png"),
  fort: require("../../assets/learning-art/game-fort.png"),
} satisfies Record<QuickGameId, number>;

export function NativePlayHub({ onPractice, onWorld, onGames, onQuickGame }: { onPractice: () => void; onWorld: (id: WorldId) => void; onGames: () => void; onQuickGame: (id: QuickGameId) => void }) {
  const { theme, displayFont } = useLearningAppearance();
  const { width, fontScale } = useWindowDimensions();
  const styles = makeStyles(theme, displayFont, fontScale >= 1.3);
  const wide = width >= 820 && fontScale < 1.3 && (width - 148) / quickGames.length >= 184 * fontScale;
  return <View style={styles.stack}>
    <Text accessibilityRole="header" style={styles.title}>Play</Text>
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>Quick games</Text>
      <View style={wide && styles.wide}>
        {quickGames.map(game => <Pressable key={game.id} accessibilityRole="button" accessibilityLabel={`Play ${game.title}`} accessibilityHint={game.description}
          onPress={() => onQuickGame(game.id)} style={({ pressed }) => [wide ? styles.feature : styles.game, pressed && styles.pressed]}>
          <Image accessible={false} source={gameArt[game.id]} resizeMode="contain" style={wide ? styles.cover : styles.thumbnail} />
          <View style={[styles.copy, wide && { flex: 0 }]}>
            <View style={styles.gameTitle}>
              <Text style={styles.gameName}>{game.title}</Text>
              <Ionicons name="arrow-forward" size={20} color={theme.action} />
            </View>
            <Text style={styles.meta}>{game.description}</Text>
          </View>
        </Pressable>)}
      </View>
    </View>
    <NativeCodingLaunch onStart={onPractice} />
    <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Explore a world</Text><Text style={styles.body}>Trace living systems and weighted networks through hands-on decisions.</Text>
      {explorationWorlds.map(world => <Pressable key={world.id} accessibilityRole="button" accessibilityLabel={`Explore ${world.title}`} onPress={() => onWorld(world.id)} style={({ pressed }) => [styles.world, pressed && styles.pressed]}>
        <View style={[styles.worldTop, (width < 360 || fontScale >= 1.3) && styles.column]}><LearningArtwork art={world.artwork} thumbnail /><View style={styles.copy}><Text style={styles.rowTitle}>{world.title}</Text><Text style={styles.meta}>{world.subject}</Text><Text style={styles.body}>{world.summary}</Text></View><Ionicons name="chevron-forward" size={20} color={theme.action} /></View>
      </Pressable>)}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Explore concept games" onPress={onGames} style={({ pressed }) => [styles.games, pressed && styles.pressed]}><View style={styles.copy}><Text style={styles.rowTitle}>Play beyond algorithms</Text><Text style={styles.body}>Prediction, matching and sequence games across subjects.</Text></View><Ionicons name="arrow-forward" size={22} color={theme.action} /></Pressable>
  </View>;
}

export function NativeLabPicker({ labs, selectedId, onSelect }: { labs: LearningHome["playgrounds"]; selectedId: string; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = makeStyles(theme, displayFont, fontScale >= 1.3);
  const selected = labs.find(item => item.id === selectedId) ?? labs[0];
  return <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Practice labs</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Choose a practice lab" accessibilityState={{ expanded: open }} onPress={() => setOpen(value => !value)} style={({ pressed }) => [styles.picker, pressed && styles.pressed]}><View style={styles.copy}><Text style={styles.meta}>Choose a lab</Text><Text style={styles.rowTitle}>{selected?.title}</Text></View><Ionicons name={open ? "chevron-up" : "chevron-down"} size={22} color={theme.action} /></Pressable>
    {open ? <View>{labs.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{ selected: item.id === selected?.id }} onPress={() => { onSelect(item.id); setOpen(false); }} style={({ pressed }) => [styles.lab, item.id === selected?.id && { backgroundColor: theme.selection }, pressed && styles.pressed]}><View style={styles.copy}><Text style={styles.rowTitle}>{item.title}</Text><Text style={styles.meta}>{item.concept}</Text></View>{item.id === selected?.id ? <Ionicons name="checkmark" size={22} color={theme.action} /> : null}</Pressable>)}</View> : null}
  </View>;
}

function makeStyles(theme: LearningTheme, displayFont?: string, large = false) {
  return StyleSheet.create({
    stack: { gap: 28, width: "100%", maxWidth: 1080, alignSelf: "center" },
    wide: { flexDirection: "row", gap: 24 }, feature: { flex: 1, gap: 12 },
    cover: { width: "100%", height: undefined, aspectRatio: 1.5 }, thumbnail: { width: large ? "25%" : "36%", height: undefined, maxWidth: 172, aspectRatio: 1.5 },
    game: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderColor: theme.divider },
    gameTitle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 4 },
    gameName: { color: theme.ink, fontSize: 20, lineHeight: 28, fontWeight: "600", flexShrink: 1 },
    title: { fontFamily: displayFont, fontSize: large ? 26 : 36, lineHeight: large ? 34 : 43, fontWeight: "700", color: theme.ink },
    heading: { fontFamily: displayFont, fontSize: large ? 24 : 29, lineHeight: large ? 32 : 36, fontWeight: "700", color: theme.ink },
    body: { fontSize: 17, lineHeight: 26, color: theme.muted }, meta: { fontSize: 14, lineHeight: 21, color: theme.muted },
    section: { gap: 12, width: "100%", maxWidth: 1080, alignSelf: "center" }, copy: { flex: 1, gap: 5 }, column: { flexDirection: "column", alignItems: "flex-start" },
    world: { paddingVertical: 18, borderBottomWidth: 1, borderColor: theme.divider, minHeight: 64 }, worldTop: { flexDirection: "row", gap: 16, alignItems: "center" },
    rowTitle: { color: theme.ink, fontSize: 18, lineHeight: 25, fontWeight: "600" }, games: { flexDirection: "row", gap: 16, alignItems: "center", borderBottomWidth: 1, borderColor: theme.divider, paddingBottom: 24, minHeight: 52 },
    picker: { minHeight: 64, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: theme.boundary, borderRadius: 12, backgroundColor: theme.surface },
    lab: { minHeight: 52, flexDirection: "row", alignItems: "center", padding: 14, gap: 12, borderBottomWidth: 1, borderColor: theme.divider }, pressed: { opacity: 0.7 },
  });
}
