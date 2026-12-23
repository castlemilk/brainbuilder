import { ArrowRight, BookOpen, Check, Copy, Download, ExternalLink } from "../design/icons/glyphs";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { buildMaterialPrompt, type MicroLesson } from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { getCustomLessons, importLessons, preflightLessons, useLearningStore } from "./store";
import { draftKey, getModelContext } from "./webmcp";
import { LearningNotice, LearningTextarea } from "./LearningPrimitives";

function readDraft() {
  try {
    return sessionStorage.getItem(draftKey) ?? "";
  } catch {
    return "";
  }
}

export function MaterialStudio({ onStart }: { onStart?: (lesson: MicroLesson) => void }) {
  const [topic, setTopic] = useState(() => {
    try {
      return sessionStorage.getItem(`${draftKey}:topic`) ?? "";
    } catch {
      return "";
    }
  });
  const [input, setInput] = useState(readDraft);
  const [preview, setPreview] = useState<MicroLesson[]>([]);
  const [importMessage, setImportMessage] = useState("");
  const [error, setError] = useState<{ message: string }>();
  const [copyResult, setCopyResult] = useState<"copied" | "manual" | null>(null);
  const [draftSaved, setDraftSaved] = useState(true);
  const [added, setAdded] = useState<MicroLesson[]>([]);
  const { lessons } = useLearningStore();
  const jsonField = useRef<HTMLTextAreaElement>(null);
  const fallbackPrompt = useRef<HTMLTextAreaElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const currentTopic = useRef(topic);
  const previewTitle = useRef<HTMLHeadingElement>(null);
  const copyPending = useRef(false);
  const [copying, setCopying] = useState(false);
  useEffect(() => {
    try {
      if (input) sessionStorage.setItem(draftKey, input);
      else sessionStorage.removeItem(draftKey);
      sessionStorage.setItem(`${draftKey}:topic`, topic);
      setDraftSaved(true);
    } catch {
      setDraftSaved(false);
    }
  }, [input, topic]);
  useEffect(() => {
    const staged = () => {
      updateInput(readDraft());
    };
    window.addEventListener("brainbuilder:material-staged", staged);
    return () => window.removeEventListener("brainbuilder:material-staged", staged);
  }, []);
  useEffect(() => {
    if (preview.length) previewTitle.current?.focus();
  }, [preview]);
  useEffect(() => {
    if (copyResult === "manual") {
      fallbackPrompt.current?.focus();
      fallbackPrompt.current?.select();
    }
  }, [copyResult]);
  useEffect(() => {
    if (added.length) (startButton.current ?? jsonField.current)?.focus();
  }, [added]);
  useLayoutEffect(() => {
    if (!error) return;
    // Focus after the description exists, then reveal the message below long drafts.
    jsonField.current?.focus();
    document.getElementById("material-error")?.scrollIntoView?.({ block: "nearest" });
  }, [error]);

  function updateInput(value: string) {
    setInput(value);
    setAdded([]);
    setImportMessage("");
    setPreview([]);
    setError(undefined);
  }

  function showError(e: unknown) {
    setError({
      message: e instanceof Error ? e.message : "Unable to read this material. Check the JSON and try again.",
    });
  }

  async function copyPrompt() {
    if (copyPending.current) return;
    copyPending.current = true;
    setCopying(true);
    setCopyResult(null);
    try {
      await navigator.clipboard.writeText(buildMaterialPrompt(topic));
      if (topic === currentTopic.current) setCopyResult("copied");
    } catch {
      if (topic === currentTopic.current) setCopyResult("manual");
    } finally {
      copyPending.current = false;
      setCopying(false);
    }
  }
  function review() {
    try {
      setPreview(preflightLessons(input).incoming);
      setError(undefined);
    } catch (e) {
      showError(e);
      setPreview([]);
    }
  }
  function commit() {
    try {
      const result = importLessons(input);
      setAdded(result.lessons);
      setImportMessage(
        `${result.lessons.length} ${result.lessons.length === 1 ? "lesson" : "lessons"} added.${result.saved ? " Saved on this device." : " Storage is unavailable. These lessons will last for this visit only."}`,
      );
      setInput("");
      setPreview([]);
      setError(undefined);
    } catch (e) {
      showError(e);
    }
  }
  function exportMaterial() {
    const blob = new Blob([JSON.stringify({ lessons: getCustomLessons() }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "brainbuilder-lessons.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="micro-material">
      <div className="micro-material-intro">
        <LearningArtwork art="material-workshop" variant="header" priority />
        <div>
          <h2>Make lessons from your notes</h2>
          <p>
            Create a lesson pack in ChatGPT using a topic, notes or a chapter. Review each lesson here before
            importing it.
          </p>
        </div>
      </div>
      {getModelContext() && (
        <LearningNotice>
          This browser supports site tools. Ask ChatGPT to read your learning context and prepare a lesson pack
          here. You review it before importing.
        </LearningNotice>
      )}
      <div className="micro-material-steps">
        <section className="micro-prepare" aria-labelledby="prepare-material-title">
          <div className="micro-material-step-heading">
            <span>1</span>
            <h3 id="prepare-material-title">Create your material</h3>
          </div>
          <label>
            What would you like to learn?
            <input
              value={topic}
              maxLength={200}
              onChange={(e) => {
                currentTopic.current = e.target.value;
                setTopic(e.target.value);
                setCopyResult(null);
              }}
              placeholder="e.g. network protocols, grammar, ecology"
            />
          </label>
          <div className="micro-inline-actions">
            <button className="micro-button primary" disabled={copying} aria-busy={copying} onClick={copyPrompt}>
              <Copy size={17} />
              Copy learning prompt
            </button>
            <a className="micro-button quiet" href="https://chatgpt.com/" target="_blank" rel="noreferrer">
              Open ChatGPT <ExternalLink size={16} />
            </a>
            <a
              className="micro-button quiet"
              href="/examples/sorted-search-lesson.json"
              download="sorted-search-lesson.json"
            >
              Download a story lesson template <Download size={16} />
            </a>
          </div>
          <p className="micro-description">
            Use ChatGPT with your own plan. Your notes are sent only when you paste them into ChatGPT. This app
            does not make paid API calls.
          </p>
          {copyResult && (
            <LearningNotice>
              {copyResult === "copied"
                ? "Prompt copied. Paste it into ChatGPT with your notes or source material."
                : "Copy the selected prompt below."}
            </LearningNotice>
          )}
          {copyResult === "manual" && (
            <LearningTextarea
              fieldRef={fallbackPrompt}
              aria-label="Learning prompt to copy"
              readOnly
              value={buildMaterialPrompt(topic)}
              rows={8}
            />
          )}
        </section>
        <section className="micro-import" aria-labelledby="import-material-title">
          <div className="micro-material-step-heading">
            <span>2</span>
            <h3 id="import-material-title">Bring your lessons back</h3>
          </div>
          <label htmlFor="material-json">Paste the lesson JSON from ChatGPT</label>
          <LearningTextarea
            fieldRef={jsonField}
            id="material-json"
            value={input}
            aria-invalid={!!error}
            aria-describedby={error ? "material-error material-draft-note" : "material-draft-note"}
            onChange={(e) => updateInput(e.target.value)}
            maxLength={100000}
            rows={6}
            spellCheck={false}
            placeholder={'{"lessons": [...]}'}
          />
          {error && (
            <LearningNotice tone="error" id="material-error">
              {error.message}
            </LearningNotice>
          )}
          <p id="material-draft-note" className="micro-field-note">
            {input
              ? draftSaved
                ? "Draft kept in this browser tab until imported or discarded."
                : "Draft storage is unavailable. Keep a copy before leaving this view."
              : "Paste a lesson pack, then check the explanations and answers."}
          </p>
          <div className="micro-inline-actions">
            <button className="micro-button" disabled={!input.trim()} onClick={review}>
              Review material <ArrowRight size={17} />
            </button>
            {input && (
              <button
                className="micro-button quiet"
                onClick={() => {
                  updateInput("");
                  jsonField.current?.focus();
                }}
              >
                Discard draft
              </button>
            )}
          </div>
        </section>
      </div>
      {importMessage && <LearningNotice tone="success">{importMessage}</LearningNotice>}
      {added.length > 0 && onStart && (
        <button ref={startButton} className="micro-button primary" onClick={() => onStart(added[0])}>
          Start {added[0].title} <ArrowRight size={18} />
        </button>
      )}
      {preview.length > 0 && (
        <section className="micro-import-preview" aria-label="Material preview">
          <h3 tabIndex={-1} ref={previewTitle}>
            Check before you learn
          </h3>
          <p>Review explanations and answers against your source. Generated material can contain mistakes.</p>
          {preview.map((l) => (
            <details key={l.id}>
              <summary>
                {l.title}{" "}
                <span>
                  {l.subject} · {l.games.length} games
                </span>
              </summary>
              {l.course && (
                <p>
                  <strong>{l.course.title}</strong> · Lesson {l.course.position}
                  <br />
                  {l.course.summary}
                </p>
              )}
              <p>{l.idea}</p>
              {l.presentation?.slides && (
                <details>
                  <summary>Reading slides · {l.presentation.slides.length}</summary>
                  {l.presentation.slides.map((slide, i) => (
                    <div key={i}>
                      <h4>{slide.title}</h4>
                      <p>{slide.body}</p>
                    </div>
                  ))}
                </details>
              )}
              {l.presentation?.story && (
                <details>
                  <summary>Story script · {l.presentation.story.scenes.length} scenes</summary>
                  {l.presentation.story.scenes.map((scene) => (
                    <div key={scene.id}>
                      <h4>{scene.title}</h4>
                      {scene.kind === "explain" ? (
                        scene.beats.map((beat) => <p key={beat.atMs}>{beat.caption}</p>)
                      ) : (
                        <>
                          <strong>{scene.prompt}</strong>
                          {scene.options.map((option) => (
                            <p key={option.id}>
                              {option.label}
                              {option.correct ? " — Correct" : ""}: {option.feedback}
                            </p>
                          ))}
                        </>
                      )}
                    </div>
                  ))}
                </details>
              )}
              <p>
                <strong>Example:</strong> {l.example}
              </p>
              <p>
                <strong>Takeaway:</strong> {l.takeaway}
              </p>
              {l.games.map((g) => (
                <div key={g.kind}>
                  <strong>{g.prompt}</strong>
                  <p>{g.explanation}</p>
                  {g.kind === "choice" ? (
                    <ul className="micro-preview-answers">
                      {g.options.map((option, i) => (
                        <li key={option}>
                          {option}
                          {g.answer === i && <strong> — Correct answer</strong>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>
                      {g.kind === "order"
                        ? `Order: ${g.items.join(" → ")}`
                        : g.pairs.map((p) => `${p.term}: ${p.meaning}`).join("; ")}
                    </p>
                  )}
                </div>
              ))}
            </details>
          ))}
          <button className="micro-button primary" onClick={commit}>
            Import {preview.length} {preview.length === 1 ? "lesson" : "lessons"} <Check size={18} />
          </button>
        </section>
      )}
      <div className="micro-material-library">
        <BookOpen size={19} aria-hidden="true" />
        <span>{lessons.length} lessons in your microlearning library</span>
        {getCustomLessons().length > 0 && (
          <button className="micro-button quiet" onClick={exportMaterial}>
            <Download size={16} />
            Export my material
          </button>
        )}
      </div>
    </div>
  );
}
