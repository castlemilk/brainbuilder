import { redKey, redKeyInk } from "../design/learning-theme";
import { NativeStateNotice } from "../states/NativeScreenState";
import { TextField } from "../design/components";
import { useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { learnerObjectives, profileValidation, toggleLearnerObjective, type LearnerObjectiveId, type LearnerProfile } from "@brainbuilder/learning-model";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { LearningText as Text } from "../components/LearningText";

type Props = { profile: LearnerProfile | null; notice: string; onSave: (profile: LearnerProfile) => Promise<void>; onHome: () => void; onTop: () => void; onLearn: () => void; onProgress: () => void; onSettings: () => void };

export function NativeProfile({ profile, notice, onSave, onHome, onTop, onLearn, onProgress, onSettings }: Props) {
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(theme, displayFont, fontScale), [theme, displayFont, fontScale]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  async function save(next: LearnerProfile) { setEditing(true); setSaving(true); try { await onSave(next); setEditing(false); } finally { setSaving(false); } }
  return <View style={styles.screen}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back to the bench" disabled={saving} onPress={onHome} style={styles.back}><Ionicons name="arrow-back" size={18} color={theme.action} /><Text style={styles.link}>Back to the bench</Text></Pressable>
    {!profile || editing ? <ProfileForm profile={profile} saving={saving} onSave={save} onCancel={profile ? () => { setEditing(false); onTop(); } : onHome} styles={styles} theme={theme} /> : <>
      <Text accessibilityRole="header" style={styles.title}>Your profile</Text>
      <Text style={styles.body}>Keep your details and learning goals up to date.</Text>
      <View style={styles.identity}>
        {fontScale < 1.3 && <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.initial}><Text style={styles.initialText}>{Array.from(profile.name)[0]?.toUpperCase()}</Text></View>}
        <View style={styles.identityCopy}><Text accessibilityRole="header" style={styles.name}>{profile.name}</Text><Text selectable style={styles.body}>{profile.email}</Text></View>
      </View>
      <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Learning goals</Text>
        {learnerObjectives.filter(goal => profile.objectiveIds.includes(goal.id)).map(goal => <View key={goal.id} style={styles.goalSummary}><Ionicons name="checkmark-circle-outline" size={22} color={theme.action} /><Text style={styles.goalTitle}>{goal.label}</Text></View>)}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => { setEditing(true); onTop(); }} style={styles.secondary}><Text style={styles.actionText}>Edit profile</Text><Ionicons name="create-outline" size={20} color={theme.action} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue learning" onPress={onLearn} style={styles.primary}><Text style={styles.primaryText}>Continue learning</Text><Ionicons name="arrow-forward" size={20} color={redKeyInk} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="View progress" onPress={onProgress} style={styles.secondary}><Text style={styles.actionText}>View progress</Text><Ionicons name="stats-chart-outline" size={20} color={theme.action} /></Pressable>
    </>}
    {notice && !(editing && notice === "Profile saved on this device.") ? <NativeStateNotice error={notice !== "Profile saved on this device."}>{notice}</NativeStateNotice> : null}
    <Text style={styles.note}>Your profile and learning goals stay on this device.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Settings" disabled={saving} onPress={onSettings} style={styles.back}><Text style={styles.link}>Settings</Text></Pressable>
  </View>;
}

function ProfileForm({ profile, saving, onSave, onCancel, styles, theme }: { profile: LearnerProfile | null; saving: boolean; onSave: (profile: LearnerProfile) => Promise<void>; onCancel: () => void; styles: ReturnType<typeof makeStyles>; theme: LearningTheme }) {
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [objectives, setObjectives] = useState<LearnerObjectiveId[]>(profile?.objectiveIds ?? ["algorithms"]);
  const [error, setError] = useState<ReturnType<typeof profileValidation>>(null);
  const nameInput = useRef<TextInput>(null), emailInput = useRef<TextInput>(null);
  async function submit() {
    const issue = profileValidation(name, email); setError(issue);
    if (issue) { (issue.field === "name" ? nameInput : emailInput).current?.focus(); AccessibilityInfo.announceForAccessibility(issue.message); return; }
    await onSave({ name: name.trim(), email: email.trim(), objectiveIds: objectives });
  }
  return <>
    <Text accessibilityRole="header" style={styles.title}>{profile ? "Edit your profile" : "Build your learning plan"}</Text>
    <Text style={styles.body}>Choose what you’re curious about. Build your understanding one small step at a time.</Text>
    <TextField label="Name" invalid={error?.field === "name"} inputRef={nameInput} accessibilityLabel="Name" accessibilityHint={error?.field === "name" ? error.message : undefined} editable={!saving} value={name} onChangeText={value => { setName(value); setError(previous => previous?.field === "name" ? null : previous); }} maxLength={80} autoCorrect={false} spellCheck={false} autoComplete="name" textContentType="name" returnKeyType="next" onSubmitEditing={() => emailInput.current?.focus()} placeholder="Your name" />
    <TextField label="Email" invalid={error?.field === "email"} inputRef={emailInput} accessibilityLabel="Email" accessibilityHint={error?.field === "email" ? error.message : undefined} editable={!saving} value={email} onChangeText={value => { setEmail(value); setError(previous => previous?.field === "email" ? null : previous); }} maxLength={254} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="done" placeholder="learner@example.com" />
    {error && <NativeStateNotice error>{error.message}</NativeStateNotice>}
    <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>What do you want to sharpen?</Text><Text style={styles.note}>Choose one or more goals.</Text>
      {learnerObjectives.map(goal => { const selected = objectives.includes(goal.id); return <Pressable key={goal.id} accessibilityRole="button" disabled={saving} accessibilityLabel={`${goal.label} objective`} accessibilityState={{ selected }} onPress={() => setObjectives(previous => toggleLearnerObjective(previous, goal.id))} style={({ pressed }) => [styles.goal, selected && styles.selected, pressed && styles.pressed]}>
        <Ionicons name={selected ? "checkbox-outline" : "square-outline"} size={24} color={theme.action} /><View style={styles.goalCopy}><Text style={styles.goalTitle}>{goal.label}</Text><Text style={styles.note}>{goal.description}</Text></View>
      </Pressable>; })}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={profile ? "Save changes" : "Build learning plan"} accessibilityState={{ disabled: saving || !name.trim() || !email.trim() }} disabled={saving || !name.trim() || !email.trim()} onPress={() => void submit()} style={[styles.primary, (saving || !name.trim() || !email.trim()) && styles.disabled]}><Text style={styles.primaryText}>{saving ? "Saving…" : profile ? "Save changes" : "Build learning plan"}</Text></Pressable>
    <Pressable accessibilityRole="button" disabled={saving} onPress={onCancel} style={styles.back}><Text style={styles.link}>{profile ? "Cancel changes" : "Explore without a plan"}</Text></Pressable>
  </>;
}

function makeStyles(c: LearningTheme, font?: string, scale = 1) { return StyleSheet.create({
  screen: { width: "100%", maxWidth: 760, alignSelf: "center", gap: 20 },
  back: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", paddingVertical: 8 },
  title: { color: c.ink, fontFamily: font, fontSize: 32, lineHeight: 39, fontWeight: "600" },
  heading: { color: c.ink, fontFamily: font, fontSize: 24, lineHeight: 31, fontWeight: "600" },
  body: { color: c.muted, fontSize: 17, lineHeight: 26 }, note: { color: c.muted, fontSize: 15, lineHeight: 23 }, link: { color: c.action, fontSize: 17, lineHeight: 26 },
  field: { gap: 8 }, label: { color: c.ink, fontSize: 17, lineHeight: 25, fontWeight: "600" },
  input: { minHeight: Math.max(52, 28 * scale + 24), borderWidth: 1, borderColor: c.boundary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: c.surface, color: c.ink, fontSize: 17 },
  section: { borderTopWidth: 1, borderTopColor: c.divider, paddingTop: 24, gap: 12 },
  goal: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 16, borderWidth: 1, borderColor: c.boundary, borderRadius: 12, backgroundColor: c.surface },
  selected: { backgroundColor: c.selection, borderColor: c.action }, goalCopy: { flex: 1, gap: 6 }, goalTitle: { color: c.ink, fontSize: 17, lineHeight: 26, flexShrink: 1, fontWeight: "500" },
  identity: { flexDirection: "row", alignItems: "center", gap: 18, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: c.divider }, identityCopy: { flex: 1, gap: 8 },
  initial: { width: 64, height: 64, borderRadius: 12, backgroundColor: c.selection, alignItems: "center", justifyContent: "center" }, initialText: { color: c.action, fontFamily: font, fontSize: 28, lineHeight: 36 },
  name: { color: c.ink, fontFamily: font, fontSize: 28, lineHeight: 36 }, goalSummary: { flexDirection: "row", gap: 12, alignItems: "flex-start", paddingVertical: 8 },
  primary: { minHeight: 52, padding: 14, ...redKey, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12 }, primaryText: { color: redKeyInk, fontSize: 17, lineHeight: 26, fontWeight: "600", flexShrink: 1 },
  secondary: { minHeight: 48, padding: 14, borderWidth: 1, borderColor: c.boundary, borderRadius: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }, actionText: { color: c.action, fontSize: 17, lineHeight: 26, flexShrink: 1 },
 disabled: { opacity: .5 }, pressed: { opacity: .75 },
}); }
