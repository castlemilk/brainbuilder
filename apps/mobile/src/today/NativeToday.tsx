import { Ionicons } from "@expo/vector-icons";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { ConceptArtwork } from "../components/ConceptArtwork";
import { todaySession } from "@brainbuilder/learning-model";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";

type Props = {
  name: string;
  courseTitle: string;
  onStart: () => void;
  onCourse: () => void;
  onDynamicProgramming: () => void;
  onCoding: () => void;
  onDiscover: () => void;
  onProfile: () => void;
  onChooseSession: () => void;
};

/**
 * THESIS: One useful session before the catalogue.
 * OWN-WORLD: Warm ivory, fine sage dividers, live Fraunces, deep teal actions,
 * and one matte selection sculpture; material belongs to the illustration.
 * STORY: Recognise the next idea, enter its real lesson, or choose a path.
 * FIRST VIEWPORT: Compact wordmark, two-line heading, art beside session title,
 * one prominent action, then a quiet path list. Tablet places both regions side by side.
 * FORM: Compact session + path list; second generated study, approved 12 Nov 2026.
 * FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
 */
export function NativeToday(props: Props) {
  const { width, fontScale } = useWindowDimensions();
  const { theme, displayFont } = useLearningAppearance();
  const styles = makeStyles(theme, displayFont);
  const expanded = width >= 768 && fontScale < 1.3;
  const stack = width < 360 || fontScale >= 1.3;
  const paths: Array<{ title: string; detail: string; icon: keyof typeof Ionicons.glyphMap; label: string; action: () => void }> = [
    { title: props.courseTitle, detail: "Visual explanations, techniques and practice.", icon: "layers-outline", label: `Open ${props.courseTitle} course`, action: props.onCourse },
    { title: "Dynamic programming", detail: "Build answers from smaller answers.", icon: "git-network-outline", label: "Open Dynamic programming course", action: props.onDynamicProgramming },
    { title: "Coding practice", detail: "Put an approach to work in code.", icon: "code-slash-outline", label: "Open coding practice", action: props.onCoding },
  ];

  return <View style={styles.root}>
    <View style={styles.topbar}>
      <Text style={styles.wordmark}>brainbuilder</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={props.onProfile} style={({ pressed }) => [styles.profile, pressed && styles.pressed]}>
        <Ionicons name="person-outline" size={23} color={theme.action} />
      </Pressable>
    </View>
    <View style={styles.intro}>
      <Text accessibilityRole="header" style={styles.title}>A little time.{"\n"}A clearer idea.</Text>
      <Text style={styles.welcome}>Welcome back, {props.name}.</Text>
    </View>
    <View style={[styles.body, expanded && styles.bodyExpanded]}>
      <View style={[styles.session, expanded && styles.sessionExpanded]}>
        <View style={[styles.sessionTop, stack && styles.sessionTopStack]}>
          <ConceptArtwork art="selection" style={[styles.art, stack && styles.artStack, expanded && styles.artExpanded]} />
          <View style={styles.sessionCopy}>
            <Text accessibilityRole="header" style={styles.sessionTitle}>{todaySession.title}</Text>
            <Text style={styles.metadata}>{todaySession.subject} · About {todaySession.minutes} min</Text>
          </View>
        </View>
        <Text style={styles.description}>{todaySession.description}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Start this session" onPress={props.onStart} style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
          <Text style={styles.primaryText}>Start this session</Text>
          <Ionicons name="arrow-forward" size={20} color={theme.onAction} />
        </Pressable>
      </View>
      <View style={[styles.explore, expanded && styles.exploreExpanded]}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Keep exploring</Text>
        <View style={styles.paths}>
          {paths.map(path => <Pressable key={path.label} accessibilityLabel={path.label} accessibilityRole="button" onPress={path.action} style={({ pressed }) => [styles.path, pressed && styles.pressed]}>
            <View style={styles.pathIcon}><Ionicons name={path.icon} size={25} color={theme.action} /></View>
            <View style={styles.pathCopy}><Text style={styles.pathTitle}>{path.title}</Text><Text style={styles.pathDetail}>{path.detail}</Text></View>
            <Ionicons name="chevron-forward" size={18} color={theme.muted} />
          </Pressable>)}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Open For you feed" onPress={props.onDiscover} style={({ pressed }) => [styles.discover, pressed && styles.pressed]}>
          <Ionicons name="compass-outline" size={26} color={theme.action} />
          <View style={styles.pathCopy}><Text style={styles.pathTitle}>For you</Text><Text style={styles.pathDetail}>Follow a curiosity. Find your next idea.</Text></View>
          <Ionicons name="arrow-forward" size={20} color={theme.action} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Choose another idea" onPress={props.onChooseSession} style={({ pressed }) => [styles.choose, pressed && styles.pressed]}>
          <Text style={styles.link}>Choose another idea</Text>
        </Pressable>
      </View>
    </View>
  </View>;
}

function makeStyles(c: LearningTheme, display?: string) {
  return StyleSheet.create({
    root: { gap: 20, width: "100%", maxWidth: 1080, alignSelf: "center" },
    topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderColor: c.divider, paddingBottom: 12 },
    wordmark: { color: c.ink, fontSize: 23, fontWeight: "700", letterSpacing: -0.6 },
    profile: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.selection, alignItems: "center", justifyContent: "center" },
    intro: { gap: 10 },
    title: { fontFamily: display, color: c.ink, fontSize: 34, lineHeight: 38, fontWeight: "700", letterSpacing: -0.7 },
    welcome: { color: c.muted, fontSize: 17, lineHeight: 25 },
    body: { gap: 28 }, bodyExpanded: { flexDirection: "row", alignItems: "flex-start", gap: 32 },
    session: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.divider, borderRadius: 18, padding: 16, gap: 16 },
    sessionExpanded: { flex: 1.1, padding: 24 },
    sessionTop: { flexDirection: "row", alignItems: "center", gap: 12 }, sessionTopStack: { flexDirection: "column", alignItems: "stretch" },
    art: { width: "43%", height: 98 }, artStack: { width: "100%", height: 130 }, artExpanded: { height: 120 },
    sessionCopy: { flex: 1, gap: 8 },
    sessionTitle: { color: c.ink, fontFamily: display, fontWeight: "700", fontSize: 24, lineHeight: 28 },
    metadata: { color: c.muted, fontSize: 14, lineHeight: 21 },
    description: { color: c.ink, fontSize: 17, lineHeight: 25, borderTopWidth: 1, borderColor: c.divider, paddingTop: 16 },
    primary: { minHeight: 52, backgroundColor: c.action, borderRadius: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, padding: 14 },
    primaryText: { color: c.onAction, fontSize: 17, lineHeight: 24, fontWeight: "600", flexShrink: 1 },
    choose: { alignItems: "center", justifyContent: "center", minHeight: 44, marginTop: 0, marginBottom: 0 },
    link: { color: c.action, fontSize: 15, lineHeight: 22, textDecorationLine: "underline" },
    explore: { gap: 16, borderTopWidth: 1, borderColor: c.divider, paddingTop: 24 }, exploreExpanded: { flex: 1, borderTopWidth: 0, paddingTop: 0 },
    sectionTitle: { color: c.ink, fontFamily: display, fontSize: 26, lineHeight: 32, fontWeight: "700" },
    paths: { gap: 10 },
    path: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: c.divider, minHeight: 84 },
    pathIcon: { backgroundColor: c.selection, width: 44, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    pathCopy: { flex: 1, gap: 5 },
    pathTitle: { color: c.ink, fontSize: 16, lineHeight: 22, fontWeight: "600" },
    pathDetail: { color: c.muted, fontSize: 14, lineHeight: 20 },
    discover: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 76, borderTopWidth: 1, borderColor: c.divider, paddingTop: 16 },
    pressed: { opacity: 0.65 },
  });
}
