import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { shelfColours, type ShelfCan } from "@brainbuilder/learning-model";
import { LearningText as Text } from "../components/LearningText";

const cream = "#FFF9E5";

export function Mark({ mark, size, ink }: { mark: ShelfCan["mark"]; size: number; ink: string }) {
  if (mark === "sun") return <Ionicons name="sunny" color={ink} size={size} />;
  if (mark === "peak") return <Ionicons name="triangle" color={ink} size={size * .85} />;
  if (mark === "leaf") return <Ionicons name="leaf" color={ink} size={size} />;
  return <View style={{ gap: size * .08 }}>
    {[0, 1, 2].map(i => <View key={i} style={{ flexDirection: "row" }}>
      {[-1, 1].map(side => <View key={side} style={{
        width: size * .44, height: size * .18, borderColor: ink,
        borderTopWidth: size * .08, borderTopLeftRadius: size, borderTopRightRadius: size,
        transform: [{ rotate: side === 1 ? "180deg" : "0deg" }],
      }} />)}
    </View>)}
  </View>;
}

export function Pattern({ pattern, width }: { pattern: ShelfCan["pattern"]; width: number }) {
  switch (pattern) {
    case "plain": return null;
    case "stripe": return <View style={{ width: "120%", height: width * .16, backgroundColor: cream, transform: [{ rotate: "-14deg" }] }} />;
    case "dots": return [0, 1, 2, 3].map(i =>
      <View key={i} style={{ width: width * .12, aspectRatio: 1, backgroundColor: cream, borderRadius: width }} />);
    case "checks": return Array.from({ length: 8 }, (_, i) =>
      <View key={i} style={{ width: "12.5%", aspectRatio: .5, justifyContent: i % 2 ? "flex-end" : "flex-start" }}>
        <View style={{ width: "100%", aspectRatio: 1, backgroundColor: cream }} />
      </View>);
  }
}

export function Can({ can, width, monochrome = false }: { can: ShelfCan; width: number; monochrome?: boolean }) {
  const colour = monochrome ? "#515754" : shelfColours[can.colour];
  return <View style={{ width, alignItems: "center" }}>
    <View style={s.rim} />
    <View style={[s.can, { height: width * 1.8, backgroundColor: colour, borderRadius: width * .14 }]}>
      <View style={{ backgroundColor: cream, width: width * .73, aspectRatio: 1, borderRadius: width, alignItems: "center", justifyContent: "center" }}>
        <Mark mark={can.mark} size={width * .53} ink={colour} />
      </View>
      <View style={s.band}><Pattern pattern={can.pattern} width={width} /></View>
      <View style={s.shade} />
      <View style={s.shine} />
    </View>
    <View style={s.rim} />
  </View>;
}

export function Parcel({ order, excluded, found }: { order: number | null; excluded: boolean; found: boolean }) {
  return <View style={[s.parcel, found && s.found, excluded && { opacity: .5 }]}>
    <View style={s.seam} /><View style={s.cord} /><View style={s.stamp} />
    <View style={[s.tag, found && { backgroundColor: "#145449" }]}>
      {excluded ? <Ionicons name="close" color="#352712" size={20} /> :
        <Text style={[s.order, found && { color: cream }]}>{order ?? "?"}</Text>}
    </View>
  </View>;
}

export function Island({ label, width }: { label: string; width: number }) {
  return <View style={[s.island, { width, height: width * .74 }]}>
    <View style={s.grove} />
    <View style={[s.grove, { left: "42%", top: -10, backgroundColor: "#638752" }]} />
    <View style={s.roof} /><View style={s.house} />
    <Text style={s.letter}>{label}</Text>
  </View>;
}

const s = StyleSheet.create({
  rim: { height: 4, width: "85%", backgroundColor: "#DFDECF", borderRadius: 3, borderWidth: 1, borderColor: "#8B8C82" },
  can: { width: "100%", justifyContent: "center", alignItems: "center", overflow: "hidden", borderBottomWidth: 3, borderBottomColor: "#0002" },
  shade: { position: "absolute", right: 0, width: "14%", height: "100%", backgroundColor: "#0002" },
  shine: { position: "absolute", left: "6%", width: "8%", height: "100%", backgroundColor: "#FFF3" },
  band: { width: "100%", position: "absolute", bottom: "9%", height: "17%", flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" },
  parcel: { width: "100%", minHeight: 42, aspectRatio: 1.06, backgroundColor: "#E5B46B", borderWidth: 1, borderColor: "#976135", borderRadius: 5,
    borderBottomWidth: 5, borderBottomColor: "#AD7041", justifyContent: "center", alignItems: "center" },
  found: { backgroundColor: "#A3D7C1", borderColor: "#145449" },
  seam: { position: "absolute", width: "100%", height: 2, backgroundColor: "#975E38" },
  cord: { position: "absolute", height: "100%", width: 3, backgroundColor: "#FDDFAC" },
  stamp: { position: "absolute", top: 3, right: 3, width: "20%", height: "24%", backgroundColor: "#B34430", borderColor: cream, borderWidth: 1, transform: [{ rotate: "6deg" }] },
  tag: { paddingHorizontal: 4, minWidth: "50%", backgroundColor: cream, borderRadius: 3, alignItems: "center", justifyContent: "center" },
  order: { fontWeight: "700", fontSize: 18, lineHeight: 24, color: "#352712", fontVariant: ["tabular-nums"] },
  island: { backgroundColor: "#EDCF91", borderWidth: 3, borderColor: "#FFECBB", borderRadius: 32, alignItems: "center", justifyContent: "center" },
  letter: { color: "#273518", fontWeight: "700", fontSize: 16, lineHeight: 22, paddingTop: 4 },
  grove: { position: "absolute", top: -8, left: "14%", width: "36%", aspectRatio: 1, borderRadius: 20, backgroundColor: "#406D52" },
  house: { position: "absolute", top: -1, right: "10%", width: 10, height: 8, backgroundColor: cream },
  roof: { position: "absolute", top: -9, right: "8%", borderBottomWidth: 9, borderBottomColor: "#B34530", borderLeftWidth: 6, borderRightWidth: 6, borderLeftColor: "transparent", borderRightColor: "transparent" },
});
