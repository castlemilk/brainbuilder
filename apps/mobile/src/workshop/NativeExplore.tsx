import { StyleSheet, View, useWindowDimensions } from "react-native";
import { codingProblems, explorationWorlds, microLessons, quickGames } from "@brainbuilder/learning-model";
import type { Course } from "@brainbuilder/courseware";
import type { PartId } from "@brainbuilder/design-system";
import { Box } from "./NativeBench";
import { Heading, Key, PartPicture } from "./parts";

export type ExplorePlace = "For you" | "Learn" | "Browse" | "Play" | "Progress" | "course" | "dynamic-programming" | "coding";
/** Everything that isn't on the line, in one place, by what you'd do there. */
export function NativeExplore({ course, onOpen }: { course: Course; onOpen: (place: ExplorePlace) => void }) {
  const wide = useWindowDimensions().width >= 768;
  const groups: { title: string; places: { to: ExplorePlace; title: string; detail: string; part: PartId; label?: string }[] }[] = [
    { title: "A few minutes", places: [
      { to: "Learn", title: "Short lessons", detail: `${microLessons.length} ideas in science, history, design and software. Two minutes each.`, part: "dial" },
      { to: "For you", title: "For you", detail: "Flick through ideas and stop when one catches you.", part: "queue", label: "Open For you feed" },
    ] },
    { title: "Go deep", places: [
      { to: "course", title: course.title, detail: `${course.units.flatMap((unit) => unit.lessons).length} lessons, from first loops to hard graphs.`, part: "tree", label: `Open ${course.title} course` },
      { to: "dynamic-programming", title: "Dynamic programming", detail: "The peg board, taken all the way.", part: "table", label: "Open Dynamic programming course" },
      { to: "coding", title: "Coding practice", detail: `${codingProblems.length} problems to solve in code.`, part: "drawers", label: "Open coding practice" },
    ] },
    { title: "Just play", places: [{ to: "Play", title: "Games and worlds", detail: `${quickGames.length} quick games, ${explorationWorlds.length} worlds to wander round, and labs to poke at.`, part: "network" }] },
    { title: "Yours", places: [{ to: "Progress", title: "Progress", detail: "What you’ve practised, saved and planned, and what’s ready to come back.", part: "columns" }] },
  ];
  return <View style={styles.page}>
    <Heading level={1} size={27}>Explore</Heading>
    <Key label="Search everything" icon="search" onPress={() => onOpen("Browse")} style={{ alignSelf: "flex-start" }} />
    {groups.map((group) => <View key={group.title} style={styles.group}><Heading>{group.title}</Heading><View style={[styles.places, wide && styles.row]}>{group.places.map((place) => <View key={place.to} style={wide && { flexBasis: "48%", flexGrow: 1 }}><Box title={place.title} detail={place.detail} label={place.label} onPress={() => onOpen(place.to)}><PartPicture part={place.part} size={84} /></Box></View>)}</View></View>)}
  </View>;
}
const styles = StyleSheet.create({ page: { width: "100%", maxWidth: 1080, alignSelf: "center", gap: 20 }, group: { gap: 12, marginTop: 4 }, places: { gap: 10 }, row: { flexDirection: "row", flexWrap: "wrap" } });
