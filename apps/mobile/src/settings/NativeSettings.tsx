import { redKey, redKeyInk } from "../design/learning-theme";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeScreenState } from "../states/NativeScreenState";
import { screenStates } from "@brainbuilder/learning-model";
import { motionOptions } from "@brainbuilder/learning-model";
import { LearningText as Text } from "../components/LearningText";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { usePreferences } from "./Preferences";
export function NativeSettings({ view, onView, onHome, onProfile, onInterests, onNotifications, onHelp }: { view: "settings" | "preferences"; onView: (view: "settings" | "preferences") => void; onHome: () => void; onProfile: () => void; onInterests: () => void; onNotifications:()=>void; onHelp:()=>void }) {
  const { theme, displayFont } = useLearningAppearance();
  const styles = useMemo(() => makeStyles(theme, displayFont), [theme, displayFont]);
  const { preferences, notice, ready } = usePreferences();
  return <View style={styles.screen}>
    <Pressable accessibilityRole="button" accessibilityLabel={view === "preferences" ? "Back to settings" : "Back to the bench"} onPress={view === "preferences" ? () => onView("settings") : onHome} style={styles.back}><Ionicons name="arrow-back" size={18} color={theme.action} /><Text style={styles.link}>{view === "preferences" ? "Settings" : "Back to the bench"}</Text></Pressable>
    {view === "preferences" ? ready ? <AnimationPreferences styles={styles} theme={theme} onCancel={() => onView("settings")} /> : <NativeScreenState kind="loading" {...screenStates.preferencesLoading}/> : <>
      <Text accessibilityRole="header" style={styles.title}>Settings</Text><Text style={styles.body}>Make Brainbuilder work for you.</Text>
      <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Learning</Text>
        {[{ title: "Profile and goals", detail: "Your details and learning goals", action: onProfile }, { title: "For you interests", detail: "Choose what appears in your feed", action: onInterests }, { title: "Animation preferences", detail: ready ? motionOptions.find(option => option.value === preferences.motion)!.label : "Loading preferences…", action: () => onView("preferences") }, { title:"Notifications and reminders", detail:"Your inbox, days and time", action:onNotifications }].map(row => <Pressable key={row.title} accessibilityRole="button" accessibilityLabel={row.title} onPress={row.action} style={styles.row}><View style={styles.copy}><Text style={styles.label}>{row.title}</Text><Text style={styles.note}>{row.detail}</Text></View><Ionicons name="chevron-forward" size={20} color={theme.action} /></Pressable>)}
      </View>
      <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Display</Text><Text style={styles.body}>Brainbuilder follows your device appearance and text size.</Text></View>
      <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>Help</Text><Pressable accessibilityRole="button" accessibilityLabel="Help and support" onPress={onHelp} style={styles.row}><View style={styles.copy}><Text style={styles.label}>Help and support</Text><Text style={styles.note}>Find an answer or prepare a report</Text></View><Ionicons name="chevron-forward" size={20} color={theme.action}/></Pressable></View>
      <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>On this device</Text><Text style={styles.body}>Changes stay on this device. Learning progress is kept separately.</Text></View>
      {!!notice && <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text>}
    </>}
  </View>;
}
function AnimationPreferences({ styles, theme, onCancel }: { styles: ReturnType<typeof makeStyles>; theme: LearningTheme; onCancel: () => void }) {
  const { preferences, notice, save } = usePreferences();
  const [motion, setMotion] = useState(preferences.motion), [saved, setSaved] = useState(false), [saving, setSaving] = useState(false);
  const dirty = motion !== preferences.motion;
  async function submit() { setSaving(true); try { setSaved(await save({ ...preferences, motion })); } finally { setSaving(false); } }
  return <>
    <Text accessibilityRole="header" style={styles.title}>Motion</Text><Text style={styles.body}>Choose how walkthroughs and transitions move.</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel="Animation preference" style={styles.options}>{motionOptions.map(option => <Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: motion === option.value, disabled: saving }} disabled={saving} onPress={() => { setMotion(option.value); setSaved(false); }} style={[styles.option, motion === option.value && styles.selected]}><Ionicons name={motion === option.value ? "radio-button-on" : "radio-button-off"} size={24} color={theme.action} /><View style={styles.copy}><Text style={styles.label}>{option.label}</Text><Text style={styles.note}>{option.description}</Text></View></Pressable>)}</View>
    <Text style={styles.body}>Your device’s reduced-motion setting always applies.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Save changes" accessibilityState={{ disabled: saving || (!dirty && !notice) }} disabled={saving || (!dirty && !notice)} onPress={() => void submit()} style={[styles.primary, (saving || (!dirty && !notice)) && styles.disabled]}><Text style={styles.primaryText}>{saving ? "Saving…" : "Save changes"}</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Cancel changes" disabled={saving} onPress={onCancel} style={styles.back}><Text style={styles.link}>Cancel changes</Text></Pressable>
    {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : saved && !dirty ? <Text accessibilityRole="text" accessibilityLiveRegion="polite" style={styles.notice}>Preferences saved on this device.</Text> : null}
  </>;
}
function makeStyles(c: LearningTheme, font?: string) { return StyleSheet.create({
  screen:{ width:"100%", maxWidth:760, alignSelf:"center", gap:20 }, back:{ minHeight:48, flexDirection:"row", alignItems:"center", gap:8, alignSelf:"flex-start", paddingVertical:8 },
  title:{ color:c.ink,fontFamily:font,fontSize:32,lineHeight:39,fontWeight:"600" }, heading:{ color:c.ink,fontFamily:font,fontSize:24,lineHeight:31,fontWeight:"600" }, body:{ color:c.muted,fontSize:17,lineHeight:26 },note:{ color:c.muted,fontSize:15,lineHeight:23 },label:{ color:c.ink,fontSize:17,lineHeight:26,fontWeight:"600" },link:{ color:c.action,fontSize:17,lineHeight:26 },
  section:{ borderTopWidth:1,borderTopColor:c.divider,paddingTop:24,gap:16 }, row:{ minHeight:76,paddingVertical:16,borderBottomWidth:1,borderBottomColor:c.divider,flexDirection:"row",alignItems:"center",gap:16 },copy:{ flex:1,gap:6 }, options:{ gap:12 },option:{ flexDirection:"row",alignItems:"flex-start",gap:14,padding:18,borderWidth:1,borderColor:c.boundary,borderRadius:12,backgroundColor:c.surface },selected:{ backgroundColor:c.selection,borderColor:c.action },primary:{ minHeight:52,padding:14,...redKey,alignItems:"center",justifyContent:"center" },primaryText:{ color:redKeyInk,fontSize:17,lineHeight:26,fontWeight:"600" },notice:{ color:c.ink,backgroundColor:c.selection,padding:16,borderRadius:12,fontSize:16,lineHeight:25 },disabled:{ opacity:.5 },
}); }
