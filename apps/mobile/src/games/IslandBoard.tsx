import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { type islandLinksView } from "@brainbuilder/learning-model";
import { LearningText as Text } from "../components/LearningText";
import { useLearningAppearance } from "../design/learning-theme";
import { Island } from "./Pieces";

type MapView = ReturnType<typeof islandLinksView>;

export function IslandBoard({ view, build, errorId }: {
  view: MapView; build: (id: string) => void; errorId?: string;
}) {
  const { theme } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const [size, setSize] = useState(280);
  const islandWidth = Math.min(size * .18, 76);
  // Five bridge targets share one row on the last map. Switch to full names if they won't fit.
  const list = fontScale >= 1.3 || size < 267;
  return <View style={s.frame} onLayout={event => setSize(event.nativeEvent.layout.width)}>
    {!list && <View style={s.sea}>
      {view.bridges.map(bridge => {
        const a = view.islands.find(i => i.id === bridge.from)!;
        const b = view.islands.find(i => i.id === bridge.to)!;
        const dx = (b.x - a.x) * size / 100, dy = (b.y - a.y) * size / 100;
        const length = Math.hypot(dx, dy);
        return <View key={bridge.id} style={[s.path, bridge.built && s.bridge, {
          width: length, top: size * bridge.y / 100 - (bridge.built ? 5 : 1),
          left: size * bridge.x / 100 - length / 2, transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
        }]} />;
      })}
      {view.islands.map(island => <View key={island.id} style={{
        position: "absolute", left: size * island.x / 100 - islandWidth / 2,
        top: size * island.y / 100 - islandWidth * .37,
      }}>
        <Island width={islandWidth} label={island.id} />
      </View>)}
    </View>}
    {view.bridges.map(bridge => {
      const disabled = bridge.built || view.outcome === "won";
      const error = bridge.id === errorId;
      const ink = bridge.built ? theme.onAction : error ? theme.danger : theme.action;
      const face = {
        borderColor: error ? theme.danger : theme.action,
        backgroundColor: bridge.built ? theme.action : error ? theme.dangerSurface : theme.surface,
      };
      return <Pressable key={bridge.id} accessibilityRole="button" accessibilityLabel={bridge.label}
        accessibilityState={{ disabled, selected: bridge.built }} disabled={disabled} onPress={() => build(bridge.id)}
        style={({ pressed }) => [list ? [s.row, face] : [s.target, { top: size * bridge.y / 100 - 24, left: size * bridge.x / 100 - 24 }], pressed && s.pressed]}>
        {list ? <Text style={[s.cost, { color: ink }]}>
          {bridge.from} to {bridge.to} · Cost {bridge.cost}{bridge.built ? " · Built" : ""}
        </Text> : <View style={[s.coin, face, bridge.built && s.linked]}>
          {bridge.built && <Ionicons name="checkmark" size={15} color={ink} />}
          <Text style={[s.cost, { color: ink }]}>{bridge.cost}</Text>
        </View>}
      </Pressable>;
    })}
  </View>;
}

const s = StyleSheet.create({
  frame: { width: "100%", maxWidth: 452, alignSelf: "center", gap: 8 },
  sea: { width: "100%", aspectRatio: 1, borderRadius: 16, backgroundColor: "#B6DFDB" },
  path: { position: "absolute", height: 2, backgroundColor: "#568985" },
  bridge: { height: 10, borderColor: "#724B29", borderTopWidth: 2, borderBottomWidth: 2, backgroundColor: "#D7A35F" },
  target: { position: "absolute", width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  coin: { minWidth: 38, minHeight: 38, borderWidth: 1, borderRadius: 24, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  linked: { borderRadius: 8, minWidth: 42 },
  row: { minHeight: 48, padding: 12, borderWidth: 1, borderRadius: 12, justifyContent: "center" },
  cost: { fontWeight: "600", fontSize: 17, lineHeight: 24 },
  pressed: { opacity: .65 },
});
