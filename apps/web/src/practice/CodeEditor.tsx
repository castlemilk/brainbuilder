import { useEffect, useRef, type ReactNode } from "react";
import { basicSetup } from "codemirror";
import { Compartment, EditorSelection, EditorState, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, lineNumbers, type DecorationSet } from "@codemirror/view";
import { indentWithTab, redo, undo } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, StreamLanguage, syntaxHighlighting, type StreamParser } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { Language } from "@brainbuilder/courseware/runner";

/** Enough of Java, C++ and Go to colour them in. */
const shared = "break case const continue default else for if return switch true false", words: Partial<Record<Language, string>> = {
  java: `${shared} boolean byte catch char class do double extends final finally float implements import instanceof int interface long new null package private protected public record short static super this throw throws try var void while`,
  cpp: `${shared} auto bool char class do double float int long namespace new nullptr nullopt operator private public short signed size_t static string struct template this throw typename unsigned using void while vector map set pair tuple optional queue stack deque priority_queue unordered_map unordered_set`,
  go: `${shared} any bool byte chan defer error fallthrough float64 func go import int interface iota make map nil package range rune select string struct type var`,
};
const reader = (language: Language): StreamParser<{ note: boolean; from: number; open: number }> => { const known = new Set(words[language]!.split(" ")); return {
  name: language, startState: () => ({ note: false, from: 0, open: 0 }), languageData: { indentOnInput: /^\s*[})\]]$/, commentTokens: { line: "//", block: { open: "/*", close: "*/" } }, closeBrackets: { brackets: ["(", "[", "{", "'", '"'] } },
  token(stream, state) {
    if (stream.sol()) { state.from = stream.indentation(); state.open = 0; }
    if (state.note) { if (stream.skipTo("*/")) { stream.match("*/"); state.note = false; } else stream.skipToEnd(); return "comment"; }
    if (stream.eatSpace()) return null;
    if (stream.match("//")) { stream.skipToEnd(); return "comment"; }
    if (stream.match("/*")) { state.note = true; return "comment"; }
    if (stream.match(/^"(?:[^"\\]|\\.)*"?|^'(?:[^'\\]|\\.)*'?|^`[^`]*`?/)) return "string";
    if (stream.match(/^\d[\w.]*/)) return "number";
    if (stream.match(/^[A-Za-z_]\w*/)) { const word = stream.current(); return known.has(word) ? (["true", "false", "null", "nil", "nullptr"].includes(word) ? "atom" : "keyword") : stream.match(/^\s*\(/, false) ? "variableName.function" : null; }
    const one = stream.next()!; if ("{([".includes(one)) state.open += 1; else if ("})]".includes(one) && state.open) state.open -= 1;
    return null;
  },
  // As far in as the line before, and one more if that line opened something.
  indent: (state, after, context) => Math.max(0, state.from + (state.open ? context.unit : 0) - (/^\s*[})\]]/.test(after) ? context.unit : 0)),
}; };
const grammar = { python: () => python(), javascript: () => javascript(), typescript: () => javascript({ typescript: true }), java: () => StreamLanguage.define(reader("java")), cpp: () => StreamLanguage.define(reader("cpp")), go: () => StreamLanguage.define(reader("go")) } satisfies Record<Language, () => unknown>;

/** The line that's running, and the line that broke. Both clear as soon as somebody types. */
const lit = StateEffect.define<{ line?: number; bad?: number }>();
const litLines = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, change) {
    let next = change.docChanged ? Decoration.none : marks;
    for (const effect of change.effects) if (effect.is(lit)) {
      const { line, bad } = effect.value, at = (number: number | undefined, name: string) => (number && number <= change.state.doc.lines ? [Decoration.line({ class: name }).range(change.state.doc.line(number).from)] : []);
      next = Decoration.set([...at(line, "cm-running"), ...at(bad, "cm-broken")], true);
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export function CodeEditor({ value, language, label, onChange, onRun, onSubmit, line, bad, onLine, tools, readOnly = false }: {
  value: string; language: Language; label: string; onChange: (value: string) => void;
  onRun?: () => void; onSubmit?: () => void; readOnly?: boolean;
  line?: number; bad?: number;
  /** Called with a line when its number is pressed. */
  onLine?: (line: number) => void;
  tools?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const callbacks = useRef({ onChange, onRun, onSubmit, onLine });
  callbacks.current = { onChange, onRun, onSubmit, onLine };
  const languageConfig = useRef(new Compartment());
  const initial = useRef({ value, language, label, readOnly });
  useEffect(() => {
    if (!host.current) return;
    const config = initial.current;
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: config.value,
        extensions: [lineNumbers({ domEventHandlers: { mousedown(view, block) { if (!callbacks.current.onLine) return false; callbacks.current.onLine(view.state.doc.lineAt(block.from).number); return true; } } }), basicSetup, litLines, languageConfig.current.of(grammar[config.language]()),
          EditorView.lineWrapping,
          syntaxHighlighting(HighlightStyle.define([
            { tag: tags.keyword, color: "#C9B8FF" },
            { tag: [tags.string, tags.regexp], color: "#9FE8C0" },
            { tag: [tags.number, tags.bool, tags.null, tags.atom], color: "#FFD95C" },
            { tag: tags.comment, color: "#A6AEDC", fontStyle: "italic" },
            { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "#8FB4FF" },
          ])),
          EditorView.contentAttributes.of({ "aria-label": config.label, "aria-multiline": "true", "spellcheck": "false", "autocapitalize": "off", "autocorrect": "off" }),
          EditorState.readOnly.of(config.readOnly),
          EditorView.editable.of(!config.readOnly),
          keymap.of([{ key: "Mod-Shift-Enter", run: () => { callbacks.current.onSubmit?.(); return true; } },
            { key: "Mod-Enter", run: () => { callbacks.current.onRun?.(); return true; } }, indentWithTab]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) callbacks.current.onChange(update.state.doc.toString());
          }),
          EditorView.theme({
            "&": { backgroundColor: "#101538", color: "#F2F4FF", fontSize: "var(--editor-size, 1rem)", maxHeight: "var(--editor-max, min(560px, 65dvh))", height: "var(--editor-height, auto)" },
            ".cm-scroller": { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", overflow: "auto" },
            ".cm-content": { padding: "16px 0", minHeight: "var(--editor-min, min(320px, 48dvh))", caretColor: "#FFC800" },
            ".cm-line": { padding: "0 12px" },
            ".cm-gutters": { backgroundColor: "#101538", color: "#A6AEDC", border: "none", padding: "0 4px" },
            ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#1E2762" },
            ".cm-running, .cm-running.cm-activeLine": { backgroundColor: "#FFC800", color: "#101538" },
            ".cm-running *": { color: "#101538 !important" },
            ".cm-broken, .cm-broken.cm-activeLine": { backgroundColor: "#7A1E10", boxShadow: "inset 5px 0 0 #FF4B2B" },
            ".cm-lineNumbers .cm-gutterElement": { cursor: "pointer", minWidth: "30px" },
            "&:not(.cm-focused) .cm-activeLine:not(.cm-running, .cm-broken), &:not(.cm-focused) .cm-activeLineGutter": { backgroundColor: "transparent" },
            "&.cm-focused": { outline: "none" },
            "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#3A49A8" },
            ".cm-content ::selection, .cm-content::selection": { backgroundColor: "#3A49A8", color: "#F2F4FF" },
            ".cm-cursor": { borderLeftColor: "#FFC800" },
            ".cm-tooltip": { backgroundColor: "#171D4B", borderColor: "#7E8ACF", color: "#F2F4FF" }
          }, { dark: true })]
      })
    });
    editor.current = view;
    return () => { view.destroy(); editor.current = null; };
  }, []);
  useEffect(() => {
    const view = editor.current;
    if (view && view.state.doc.toString() !== value) view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
  }, [value]);
  useEffect(() => {
    editor.current?.dispatch({ effects: languageConfig.current.reconfigure(grammar[language]()) });
  }, [language]);
  useEffect(() => {
    const view = editor.current;
    if (!view) return;
    view.dispatch({ effects: lit.of({ line, bad }) });
    const at = line ?? bad, scroller = view.scrollDOM;
    if (!at || at > view.state.doc.lines) return;
    // Only the editor scrolls to keep up, never the page.
    const spot = view.lineBlockAt(view.state.doc.line(at).from);
    if (spot.top < scroller.scrollTop || spot.bottom > scroller.scrollTop + scroller.clientHeight - 20) scroller.scrollTop = Math.max(0, spot.top - scroller.clientHeight / 3);
  }, [line, bad, value]);
  return <div className="practice-code-editor">
    {!readOnly && <div className="practice-edit-tools">
      <button type="button" aria-label="Undo code edit" onClick={() => { if (editor.current) { undo(editor.current); editor.current.focus(); } }}>Undo</button>
      <button type="button" aria-label="Redo code edit" onClick={() => { if (editor.current) { redo(editor.current); editor.current.focus(); } }}>Redo</button>
      <button type="button" aria-label="Select all code" onClick={() => { if (editor.current) { editor.current.dispatch({ selection: EditorSelection.single(0, editor.current.state.doc.length) }); editor.current.focus(); } }}>Select all</button>
      {tools}
    </div>}
    <div ref={host} className="practice-codemirror" />
  </div>;
}
