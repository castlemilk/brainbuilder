import { redKey, redKeyInk } from "./learning-theme";
import { useMemo, useRef, type RefObject } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View, useWindowDimensions, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { foundation, type ActionVariant, type Choice } from "@brainbuilder/design-system";
import { LearningText as Text } from "../components/LearningText";
import { useLearningAppearance, type LearningTheme } from "./learning-theme";
export { TaskCheck, HintDisclosure } from "./elements";
export { AnswerGroup, LessonPosition } from "./reference-components";

/** Native counterpart of the Gamma-based web action. Text always wraps and scales. */
export function Button({ label, onPress, variant = "primary", loading = false, disabled = false, direction, style }: { label: string; onPress: () => void; variant?: ActionVariant; loading?: boolean; disabled?: boolean; direction?: "back" | "forward"; style?: StyleProp<ViewStyle> }) {
  const { theme } = useLearningAppearance();
  const s = useMemo(() => learningStyles(theme), [theme]);
  const quiet = variant === "quiet", foreground = variant === "primary" ? redKeyInk : theme.action;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress} style={({ pressed }) => [s.action, variant === "primary" ? s.primary : quiet ? s.quiet : s.control, style, (pressed || disabled || loading) && s.pressed]}>
    {direction === "back" && <Ionicons name="arrow-back" size={18} color={foreground} />}
    {loading && <ActivityIndicator color={foreground} accessible={false} />}
    <Text style={[s.actionText, { color: foreground, fontWeight: quiet ? "400" : "600" }]}>{label}</Text>
    {direction === "forward" && <Ionicons name="arrow-forward" size={18} color={foreground} />}
  </Pressable>;
}

export function ChoiceGroup<T extends string>({ label, choices, value, onChange, disabled = false }: { label: string; choices: readonly Choice<T>[]; value: T; onChange: (value: T) => void; disabled?: boolean }) {
  const { theme } = useLearningAppearance(), s = useMemo(() => learningStyles(theme), [theme]);
  return <View accessibilityRole="toolbar" accessibilityLabel={label} style={s.wrap}>{choices.map(choice => <Pressable key={choice.value} accessibilityRole="button" accessibilityLabel={choice.label} accessibilityState={{ selected: value === choice.value, disabled: disabled || choice.disabled }} disabled={disabled || choice.disabled} onPress={() => onChange(choice.value)} style={({ pressed }) => [s.control, value === choice.value && s.selected, (pressed || disabled || choice.disabled) && s.pressed]}><Text style={[s.link, value === choice.value && { fontWeight: "600" }]}>{choice.label}</Text></Pressable>)}</View>;
}

/** Gamma search behavior expressed with a native input, visible label and clear action. */
export function SearchField({ label, value, onChange, description, error, disabled = false, inputRef: externalRef, placeholder, clearLabel }: { inputRef?: RefObject<TextInput | null>; placeholder?: string; clearLabel?: string; label: string; value: string; onChange: (value: string) => void; description?: string; error?: string; disabled?: boolean }) {
  const { theme } = useLearningAppearance(), { fontScale } = useWindowDimensions(), localRef = useRef<TextInput>(null);
  const input = externalRef ?? localRef;
  const s = useMemo(() => learningStyles(theme), [theme]);
  return <View style={{ gap: foundation.space.sm, maxWidth: foundation.layout.fieldWidth }}>
    <Text style={s.strong}>{label}</Text>
    <View style={[s.searchControl, error ? { borderColor: theme.danger } : undefined, disabled && s.pressed]}>
      <Ionicons name="search" size={18} color={theme.muted} accessible={false} />
      <TextInput key={fontScale} ref={input} accessibilityLabel={label} accessibilityHint={error || description} placeholder={placeholder} autoCorrect={false} editable={!disabled} value={value} onChangeText={onChange} autoCapitalize="none" returnKeyType="search" placeholderTextColor={theme.muted} selectionColor={theme.action} style={s.searchInput} />
      {!!value && <Pressable accessibilityRole="button" accessibilityLabel={clearLabel ?? `Clear ${label.toLowerCase()}`} disabled={disabled} onPress={() => { onChange(""); input.current?.focus(); }} style={s.clear}><Ionicons name="close" size={20} color={theme.action} /></Pressable>}
    </View>
    {!!(error || description) && <Text accessibilityLiveRegion={error ? "polite" : undefined} style={[s.note, error ? { color: theme.danger } : undefined]}>{error || description}</Text>}
  </View>;
}

/** Shared typography, rhythm and controls for learning utility screens. Domain layouts stay local. */
export function learningStyles(t: LearningTheme, font?: string, scale = 1) {
  const { space, radius, control, type } = foundation;
  return StyleSheet.create({
    screen: { gap: 20 },
    title: { color: t.ink, fontFamily: font, fontSize: scale >= 1.3 ? 22 : 32, lineHeight: scale >= 1.3 ? 30 : 40, fontWeight: "600" },
    heading: { color: t.ink, fontFamily: font, fontSize: scale >= 1.3 ? 20 : type.heading.size, lineHeight: scale >= 1.3 ? 28 : type.heading.line, fontWeight: "600" },
    body: { color: t.muted, fontSize: type.body.size, lineHeight: type.body.line, flexShrink: 1 },
    strong: { color: t.ink, fontSize: type.body.size, lineHeight: type.body.line, fontWeight: "600", flexShrink: 1 },
    action: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.md, maxWidth: "100%" },
    actionText: { fontSize: type.label.size, lineHeight: type.label.line, flexShrink: 1, textAlign: "center" },
    primary: { minHeight: control.primaryMinHeight, ...redKey, paddingHorizontal: 20, paddingVertical: 14, justifyContent: "center", alignItems: "center" },
    primaryText: { color: redKeyInk, fontWeight: "600", fontSize: type.label.size, lineHeight: type.label.line },
    quiet: { minHeight: control.minHeight, flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 10, paddingVertical: 10 },
    link: { color: t.action, fontSize: type.body.size, lineHeight: type.label.line, flexShrink: 1 },
    wrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
    control: { borderWidth: 1, borderColor: t.boundary, backgroundColor: t.surface, borderRadius: radius.control, minHeight: control.minHeight, maxWidth: "100%", paddingVertical: 10, paddingHorizontal: space.lg, justifyContent: "center" },
    selected: { borderColor: t.action, backgroundColor: t.selection },
    tabs: { flexDirection: scale >= 1.3 ? "column" : "row", maxWidth: foundation.layout.fieldWidth, backgroundColor: t.selection, borderRadius: radius.control, padding: space.xs, gap: space.xs },
    tab: { flex: scale >= 1.3 ? 0 : 1, minHeight: control.minHeight, padding: 10, borderRadius: radius.inner, alignItems: "center", justifyContent: "center" },
    tabText: { color: t.ink, fontSize: type.body.size, lineHeight: type.label.line },
    selectedTab: { backgroundColor: t.action },
    selectedTabText: { color: t.onAction, fontWeight: "600" },
    section: { marginTop: space.md, paddingTop: space.xl, borderTopWidth: 1, borderTopColor: t.divider, gap: space.md },
    row: { paddingVertical: space.xl, borderBottomWidth: 1, borderBottomColor: t.divider, flexDirection: "row", gap: space.lg },
    rowCopy: { flex: 1, gap: 6 },
    rowTitle: { color: t.ink, fontSize: type.row.size, lineHeight: type.row.line, fontWeight: "600" },
    note: { color: t.muted, fontSize: type.caption.size, lineHeight: type.caption.line, marginTop: space.md },
    pressed: { opacity: .65 },
    searchControl: { flexDirection: "row", alignItems: "center", gap: space.sm, borderWidth: 1, borderColor: t.boundary, borderRadius: radius.control, backgroundColor: t.surface, paddingLeft: space.md },
    searchInput: { flex: 1, minWidth: 0, minHeight: control.minHeight, color: t.ink, fontSize: type.body.size, lineHeight: type.body.line, paddingVertical: 10 },
    clear: { minWidth: control.minHeight, minHeight: control.minHeight, alignItems: "center", justifyContent: "center" },
  });
}

export function TextField({label,description,error,invalid=!!error,inputRef,...props}: Omit<TextInputProps,"children"|"value"|"onChangeText"> & {value:string;onChangeText:(value:string)=>void;label:string;description?:string;error?:string;invalid?:boolean;inputRef?:RefObject<TextInput|null>}) {
  const {theme}=useLearningAppearance(),{fontScale}=useWindowDimensions();
  const s=useMemo(()=>learningStyles(theme),[theme]);
  return <View style={{gap:foundation.space.sm,maxWidth:foundation.layout.fieldWidth}}><Text style={s.strong}>{label}</Text><TextInput {...props} key={fontScale} ref={inputRef} accessibilityLabel={label} accessibilityHint={error||description||props.accessibilityHint} placeholderTextColor={theme.muted} selectionColor={theme.action} style={[s.control,{fontSize:17,lineHeight:27,color:theme.ink,padding:12},invalid?{borderColor:theme.danger}:undefined,props.style]}/>{!!(error||description)&&<Text accessibilityLiveRegion={error?"polite":undefined} style={[s.note,error?{color:theme.danger}:undefined]}>{error||description}</Text>}</View>;
}
