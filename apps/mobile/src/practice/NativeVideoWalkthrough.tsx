import { LearningText as Text } from "../components/LearningText";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, View } from "react-native";
import { codingVideoAssetUrl, formatVideoTimestamp, type CodingSolutionVideo } from "@brainbuilder/learning-model";

type Colors = { ink: string; muted: string; line: string; accent: string; surface: string; error: string };

export function NativeVideoWalkthrough({ video, webUrl, palette }: { video: CodingSolutionVideo; webUrl?: string; palette: Colors }) {
  const [busy, setBusy] = useState<"watch" | "transcript" | "captions" | null>(null);
  const [error, setError] = useState("");
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const alive = useRef(true);
  const request = useRef<AbortController | null>(null);
  const touchTarget = Platform.OS === "android" ? 48 : 44;
  const audioTranscript = video.audioTranscript;
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; request.current?.abort(); };
  }, []);
  useEffect(() => {
    setTranscriptOpen(false); setAudioOpen(false); setError(""); setBusy(null);
    request.current?.abort(); request.current = null;
    return () => { request.current?.abort(); request.current = null; };
  }, [video.src]);

  async function openAsset(path: string, action: "watch" | "transcript" | "captions") {
    if (request.current) return;
    const controller = new AbortController(); request.current = controller;
    setBusy(action); setError("");
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const url = codingVideoAssetUrl(path, webUrl || process.env.EXPO_PUBLIC_WEB_URL || "https://brainbuilder.apps.deephost.benebsworth.com");
      if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
      // Native fetch has no browser CORS restriction. Check reachability before handing off to the system browser.
      if (Platform.OS !== "web") {
        const response = await fetch(url, { method: "HEAD", signal: controller.signal, credentials: "omit" });
        if (!response.ok) throw new Error("unavailable");
      }
      if (!alive.current || controller.signal.aborted || request.current !== controller) return;
      await Linking.openURL(url);
    } catch {
      if (alive.current && request.current === controller) setError(action === "watch" ? "The video could not open. Check your connection and try again. You can still read the narration script below." : "The transcript file could not open. Check your connection and try again. You can still read the audio transcript here.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        if (alive.current) setBusy(null);
      }
    }
  }

  function watch() {
    const page = video.watchUrl || `${video.src.slice(0, video.src.lastIndexOf("/") + 1)}index.html`;
    return openAsset(page, "watch");
  }

  return <View style={[styles.section, { borderColor: palette.line }]}>
    <Text accessibilityRole="header" style={[styles.heading, { color: palette.ink }]}>Video walkthrough</Text>
    <Text style={[styles.body, { color: palette.muted }]}>{video.language === "python" ? "Python" : "JavaScript"} · {formatVideoTimestamp(video.durationSeconds)} · narrated, with captions</Text>
    <Text style={[styles.body, { color: palette.ink }]}>Watch the solution in your browser. Video needs a connection; the narration script{audioTranscript ? " and audio transcript are" : " is"} available here.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={busy === "watch" ? "Checking video connection" : "Watch walkthrough"} accessibilityState={{ disabled: !!busy, busy: busy === "watch" }} disabled={!!busy} onPress={() => { void watch(); }} style={({ pressed }) => [styles.button, { minHeight: touchTarget, borderColor: palette.line, backgroundColor: palette.surface, opacity: pressed || busy ? 0.6 : 1 }]}>
      {busy === "watch" ? <ActivityIndicator color={palette.accent} /> : null}<Text style={[styles.buttonText, { color: palette.accent }]}>{busy === "watch" ? "Checking connection…" : "Watch walkthrough"}</Text>
    </Pressable>
    {error ? <Text accessibilityRole="alert" style={[styles.body, { color: palette.error }]}>{error}</Text> : null}
    {audioTranscript ? <>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: audioOpen }} onPress={() => setAudioOpen(value => !value)} style={[styles.button, { minHeight: touchTarget, borderColor: palette.line, backgroundColor: palette.surface }]}><Text style={[styles.buttonText, { color: palette.ink }]}>{audioOpen ? "Hide audio transcript" : "Read audio transcript"}</Text></Pressable>
      {audioOpen ? <View style={styles.chapter}>
        <Text accessibilityRole="header" style={[styles.chapterTitle, { color: palette.ink }]}>Audio transcript</Text>
        <Text style={[styles.body, { color: palette.muted }]}>Recognized from the video’s audio.{!audioTranscript.reviewed ? " Automatic recognition can contain errors, especially code names." : ""}</Text>
        {audioTranscript.src ? <Pressable accessibilityRole="link" accessibilityLabel="Download audio transcript" accessibilityState={{ disabled: !!busy, busy: busy === "transcript" }} disabled={!!busy} onPress={() => { void openAsset(audioTranscript.src, "transcript"); }} style={[styles.button, { minHeight: touchTarget, borderColor: palette.line, backgroundColor: palette.surface }]}><Text style={[styles.buttonText, { color: palette.accent }]}>{busy === "transcript" ? "Checking connection…" : "Download audio transcript"}</Text></Pressable> : null}
        {audioTranscript.srt ? <Pressable accessibilityRole="link" accessibilityLabel="Download SRT captions" accessibilityState={{ disabled: !!busy, busy: busy === "captions" }} disabled={!!busy} onPress={() => { void openAsset(audioTranscript.srt, "captions"); }} style={[styles.button, { minHeight: touchTarget, borderColor: palette.line, backgroundColor: palette.surface }]}><Text style={[styles.buttonText, { color: palette.accent }]}>{busy === "captions" ? "Checking connection…" : "Download SRT captions"}</Text></Pressable> : null}
        {audioTranscript.segments.map(segment => <View key={segment.id} style={styles.audioSegment}><Text selectable accessibilityLabel={`Audio timestamp ${formatVideoTimestamp(segment.startSeconds)}`} style={[styles.body, styles.audioTimestamp, { color: palette.muted }]}>{formatVideoTimestamp(segment.startSeconds)}</Text><Text selectable style={[styles.body, styles.audioText, { color: palette.ink }]}>{segment.text}</Text></View>)}
      </View> : null}
    </> : null}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: transcriptOpen }} onPress={() => setTranscriptOpen(value => !value)} style={[styles.button, { minHeight: touchTarget, borderColor: palette.line, backgroundColor: palette.surface }]}><Text style={[styles.buttonText, { color: palette.ink }]}>{transcriptOpen ? "Hide narration script" : "Read narration script"}</Text></Pressable>
    {transcriptOpen ? video.chapters.map(chapter => <View key={chapter.id} style={styles.chapter}><Text accessibilityRole="header" style={[styles.chapterTitle, { color: palette.ink }]}>{formatVideoTimestamp(chapter.startSeconds)} · {chapter.title}</Text><Text selectable style={[styles.body, { color: palette.ink }]}>{chapter.narration}</Text></View>) : null}
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 12, marginTop: 12, paddingTop: 20, borderTopWidth: 1 },
  heading: { fontSize: 22, lineHeight: 29, fontWeight: "600" },
  body: { fontSize: 17, lineHeight: 25 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 11, paddingHorizontal: 15, borderWidth: 1, borderRadius: 12 },
  buttonText: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  chapter: { gap: 8, marginTop: 12 },
  chapterTitle: { fontSize: 18, lineHeight: 25, fontWeight: "600" },
  audioSegment: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 8 },
  audioTimestamp: { minWidth: 48, fontVariant: ["tabular-nums"] },
  audioText: { flex: 1 },
});
