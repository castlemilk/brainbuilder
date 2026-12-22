import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import { Compartment, EditorSelection, EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { indentWithTab, redo, undo } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { CodingLanguage } from "@brainbuilder/learning-model";

export function CodeEditor({ value, language, label, onChange, onRun, onSubmit, readOnly = false }: {
  value: string; language: CodingLanguage; label: string; onChange: (value: string) => void;
  onRun?: () => void; onSubmit?: () => void; readOnly?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const callbacks = useRef({ onChange, onRun, onSubmit });
  callbacks.current = { onChange, onRun, onSubmit };
  const languageConfig = useRef(new Compartment());
  const initial = useRef({ value, language, label, readOnly });
  useEffect(() => {
    if (!host.current) return;
    const config = initial.current;
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: config.value,
        extensions: [basicSetup, languageConfig.current.of(config.language === "python" ? python() : javascript()),
          EditorView.lineWrapping,
          syntaxHighlighting(HighlightStyle.define([
            { tag: tags.keyword, color: "#C9B8FF" },
            { tag: [tags.string, tags.regexp], color: "#9FE8C0" },
            { tag: [tags.number, tags.bool, tags.null], color: "#FFD95C" },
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
            "&": { backgroundColor: "#101538", color: "#F2F4FF", fontSize: "1rem", maxHeight: "min(560px, 65dvh)" },
            ".cm-scroller": { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", overflow: "auto" },
            ".cm-content": { padding: "16px 0", minHeight: "min(320px, 48dvh)", caretColor: "#FFC800" },
            ".cm-line": { padding: "0 12px" },
            ".cm-gutters": { backgroundColor: "#101538", color: "#A6AEDC", border: "none", padding: "0 4px" },
            ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#1E2762" },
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
    editor.current?.dispatch({ effects: languageConfig.current.reconfigure(language === "python" ? python() : javascript()) });
  }, [language]);
  return <div className="practice-code-editor">
    {!readOnly && <div className="practice-edit-tools">
      <button type="button" aria-label="Undo code edit" onClick={() => { if (editor.current) { undo(editor.current); editor.current.focus(); } }}>Undo</button>
      <button type="button" aria-label="Redo code edit" onClick={() => { if (editor.current) { redo(editor.current); editor.current.focus(); } }}>Redo</button>
      <button type="button" aria-label="Select all code" onClick={() => { if (editor.current) { editor.current.dispatch({ selection: EditorSelection.single(0, editor.current.state.doc.length) }); editor.current.focus(); } }}>Select all</button>
    </div>}
    <div ref={host} className="practice-codemirror" />
  </div>;
}
