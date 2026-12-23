import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AppState, BackHandler, Keyboard, Linking, PanResponder, Platform, Pressable, Share, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { learningChanged } from "../../../web/src/adaptive/store";
import { startVisit } from "../../../web/src/feed/visit";
import { Bench } from "./Bench";
import { isBrowser, keep, openKeep } from "./keep";
import { bench, fonts, Icon, useColours, Words } from "./kit";
import type { News } from "./share";
import Surface, { type Handover } from "./Surface";
import type { SurfaceMove } from "./surface-place";
import { at, move, start, tabFor, tabs, takesTheScreen, type TabId } from "./trail";

/** The phone app: its own tabs and bench, and the web app's own lessons, feed and machines in between. */
export default function Phone() {
  const [ready, setReady] = useState(false), [lettered, failed] = useFonts(fonts);
  useEffect(() => { void openKeep().then(() => { startVisit(); setReady(true); }); }, []);
  if (!ready || !(lettered || failed)) return <View style={{ flex: 1, backgroundColor: bench.field }} />;
  return <SafeAreaProvider><Rooms /></SafeAreaProvider>;
}

/** What's saved, shared with the page. It gets everything once, when it opens, and after that only what changes here. */
function useShared() {
  const [handover, setHandover] = useState<Handover>(), [news, setNews] = useState<News[]>([]), count = useRef(0), fromPage = useRef(false);
  useEffect(() => (isBrowser ? undefined : keep.watch(({ key, value }) => { if (fromPage.current) return; const at = ++count.current; setNews((all) => [...all.slice(-40), { at, key, value }]); })), []);
  const onOpen = useCallback(async (to: string) => setHandover({ to, saved: keep.all(), at: count.current }), []);
  const onKeep = useCallback(async (key: string, value: string | null) => {
    fromPage.current = true;
    try { if (value === null) keep.remove(key); else keep.set(key, value); } catch { /* It can't be read, so it's left as it is. */ } finally { fromPage.current = false; }
    window.dispatchEvent(new Event(learningChanged));
  }, []);
  /** The page has its own copy by now, so it needn't be sent along with every other change. */
  const given = useCallback(() => setHandover((one) => (one && Object.keys(one.saved).length ? { ...one, saved: {} } : one)), []);
  return { given, shared: { handover, news, onOpen, onKeep } };
}

const site = process.env.EXPO_PUBLIC_WEB_URL || "https://brainbuilder.apps.deephost.benebsworth.com";
/** Only ever the site, or the code checker's own address if it has one. A page can't use this to reach anywhere else. */
const allowed = [site, process.env.EXPO_PUBLIC_API_URL, process.env.EXPO_PUBLIC_CODE_API_URL].flatMap((one) => (one ? [one.replace(/\/+$/, "") + "/"] : []));
const outward = {
  async onAsk(url: string, method: string, body: string | null) {
    if (!allowed.some((one) => url.startsWith(one))) throw new Error("That isn’t ours to ask.");
    const answer = await fetch(url, { method, body: body ?? undefined, headers: body === null ? undefined : { "Content-Type": "application/json" }, credentials: "omit" });
    return { status: answer.status, body: await answer.text() };
  },
  async onLeave(url: string) { if (/^https?:\/\//i.test(url)) await Linking.openURL(url).catch(() => {}); },
  async onSave(name: string, text: string) { await Share.share({ title: name, message: text }).catch(() => {}); },
};

function Rooms() {
  const [trail, step] = useReducer(move, undefined, () => start(isBrowser ? location.pathname + location.search : "/")), here = at(trail), home = here.url === "/", whole = takesTheScreen(here.url);
  const colours = useColours(), insets = useSafeAreaInsets(), { fontScale } = useWindowDimensions(), { shared, given } = useShared();
  const [drawn, setDrawn] = useState(""), [now, setNow] = useState(Date.now), [slow, setSlow] = useState(""), [darkTop, setDarkTop] = useState(false);
  const onTop = useCallback(async (dark: boolean) => setDarkTop(dark), []);
  const go = useCallback((url: string) => { Keyboard.dismiss(); step({ do: "go", url }); }, []);
  const onMove = useCallback(async (next: SurfaceMove) => step(next), []);
  const onDrawn = useCallback(async (id: string) => { setDrawn(id); given(); }, []);
  useEffect(() => {
    const back = Platform.OS === "android" ? BackHandler.addEventListener("hardwareBackPress", () => { if (trail.length === 1) return false; step({ do: "back" }); return true; }) : undefined;
    return () => back?.remove();
  }, [trail.length]);
  useEffect(() => { const watching = AppState.addEventListener("change", (state) => {
    if (!isBrowser) void keep.save();
    if (state === "active") { startVisit(); setNow(Date.now()); }
  }); return () => watching.remove(); }, []);
  useEffect(() => { if (home) setNow(Date.now()); }, [home]);
  // The bench stays up until the page behind it has something to show, so there's never an empty screen in between.
  const left = useRef(home);
  if (home) left.current = true; else if (drawn === here.id || slow === here.id) left.current = false;
  const covered = home || left.current;
  useEffect(() => { if (home || !covered) return; const timer = setTimeout(() => setSlow(here.id), 2500); return () => clearTimeout(timer); }, [home, covered, here.id]);
  const edges = useMemo(() => ({ top: insets.top, right: insets.right, bottom: whole ? insets.bottom : 0, left: insets.left }), [insets.top, insets.right, insets.bottom, insets.left, whole]);
  const page = useMemo(() => <Surface at={here} canGoBack={trail.length > 1} showing={!home} boxed={isBrowser} site={site} edges={edges} textScale={Math.min(1.6, fontScale)} {...shared} {...outward} onMove={onMove} onDrawn={onDrawn} onTop={onTop} dom={surfaceView} />, [here, trail.length > 1, home, shared.handover, shared.news, edges, fontScale]);
  return <View style={{ flex: 1, backgroundColor: colours.canvas }}>
    <StatusBar style={covered || isBrowser ? "auto" : darkTop ? "light" : "dark"} />
    <View style={{ flex: 1 }}>
      <View style={StyleSheet.absoluteFill} aria-hidden={covered}>{page}</View>
      {covered && <View style={[StyleSheet.absoluteFill, { backgroundColor: colours.canvas, paddingTop: insets.top }]}><Bench now={now} onGo={go} /></View>}
    </View>
    {Platform.OS === "ios" && trail.length > 1 && <EdgeSwipe onBack={() => step({ do: "back" })} />}
    {!whole && <Tabs on={tabFor(here.url)} onPick={(url) => { Keyboard.dismiss(); step({ do: "tab", url }); }} />}
  </View>;
}
const surfaceView = { style: { flex: 1 }, bounces: false, contentInsetAdjustmentBehavior: "never", automaticallyAdjustsScrollIndicatorInsets: false, hideKeyboardAccessoryView: true, mediaPlaybackRequiresUserAction: false } as const;

/** A swipe in from the left edge goes back, as it does everywhere else on an iPhone. */
function EdgeSwipe({ onBack }: { onBack: () => void }) {
  const back = useRef(onBack);
  back.current = onBack;
  const swipe = useMemo(() => PanResponder.create({ onStartShouldSetPanResponder: () => true, onPanResponderRelease: (_event, { dx, dy }) => { if (dx > 56 && dx > Math.abs(dy) * 1.5) back.current(); } }), []);
  return <View {...swipe.panHandlers} aria-hidden style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14 }} />;
}

function Tabs({ on, onPick }: { on?: TabId; onPick: (url: string) => void }) {
  const colours = useColours(), insets = useSafeAreaInsets();
  return <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 6, paddingTop: 9, paddingHorizontal: 12, paddingBottom: Math.max(10, insets.bottom - 4), backgroundColor: colours.surface, borderTopWidth: 2, borderTopColor: colours.divider }}>
    {tabs.map(({ id, label, url }) => {
      const lit = id === on, colour = lit ? bench.onFlow : colours.muted;
      return <Pressable key={id} onPress={() => onPick(url)} accessibilityRole="tab" accessibilityLabel={label} aria-selected={lit} style={{ flex: 1 }}>
        {({ pressed }) => <View style={{ minHeight: 56, alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 14, backgroundColor: lit ? bench.flow : "transparent", borderBottomWidth: lit ? 3 : 0, borderBottomColor: bench.flowEdge, transform: [{ translateY: lit ? -2 : pressed ? 1 : 0 }] }}><Icon id={id} colour={colour} lamp={lit ? "#fff" : colours.selection} /><Words as="caption" colour={colour} maxFontSizeMultiplier={1.25} numberOfLines={1} style={{ fontFamily: "Onest-Bold", lineHeight: 19 }}>{label}</Words></View>}
      </Pressable>;
    })}
  </View>;
}
