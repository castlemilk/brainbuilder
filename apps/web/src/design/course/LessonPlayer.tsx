import type { Term } from "@brainbuilder/courseware/kit";
import { ArrowRight, BookA, X } from "../icons/glyphs";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { followLink, type Navigate } from "../../lib/navigation";
import { Button } from "../components";
import { StepTube } from "../workshop/Machines";
import { Rich } from "./Rich";
import "./course.css";

export type PlayerSection = { id: string; title: string; content: ReactNode };
/**
 * A lesson, a section at a time. What you've opened stays on the page to scroll back through. Nothing is locked: a
 * question you skip is a question you skipped.
 */
export function LessonPlayer({ title, promise, picture, sections, opened, onOpen, ending, back, terms, met, onNavigate, notice }: {
  title: string; promise: ReactNode; picture?: ReactNode; sections: readonly PlayerSection[];
  /** Sections already open when the page loads. */
  opened: number; onOpen: (section: number) => void; ending: ReactNode;
  back: { href: string; label: string }; terms: readonly Term[]; met: ReadonlySet<string>; onNavigate: Navigate; notice?: ReactNode;
}) {
  const [at, setAt] = useState(() => Math.max(0, Math.min(opened, sections.length)));
  const [reading, setReading] = useState(0), [drawer, setDrawer] = useState(false);
  const root = useRef<HTMLElement>(null), moved = useRef(false);
  const done = at >= sections.length;
  useLayoutEffect(() => {
    if (!moved.current) return;
    const heading = root.current?.querySelector<HTMLElement>(`[data-section="${at}"] > h2, [data-section="${at}"] h2`);
    heading?.focus({ preventScroll: true });
    heading?.closest("[data-section]")?.scrollIntoView?.({ block: "start", behavior: matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth" });
  }, [at]);
  // The tube follows what's on the screen, so scrolling back shows where you are.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seen = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setReading(Number((entry.target as HTMLElement).dataset.section)); }), { rootMargin: "-30% 0px -60% 0px" });
    root.current?.querySelectorAll("[data-section]").forEach((section) => seen.observe(section));
    return () => seen.disconnect();
  }, [at]);
  function go() { moved.current = true; const next = at + 1; setAt(next); onOpen(next); }
  return <main id="main-content" className="ck-lesson" ref={root} tabIndex={-1}>
    <header className="ck-top bb-on-surface">
      <a href={back.href} className="ck-top-key" aria-label={back.label} onClick={(event) => followLink(event, onNavigate)}><X size={24} aria-hidden="true" /></a>
      <StepTube steps={sections.length + 1} current={Math.min(reading, at)} label="Part" />
      {terms.length > 0 ? <button type="button" className="ck-top-key" onClick={() => setDrawer(true)} aria-haspopup="dialog"><BookA size={22} aria-hidden="true" /><span>Words</span></button> : <span />}
    </header>
    <div className="ck-title"><div><h1>{title}</h1><p>{promise}</p></div>{picture}</div>
    {notice}
    {sections.slice(0, at + 1).map((section, i) => <section key={section.id} className="ck-section" data-section={i}><h2 tabIndex={-1}>{section.title}</h2>{section.content}</section>)}
    {!done && <div className="ck-on"><Button onClick={go}>{at === sections.length - 1 ? "Finish the lesson" : "Keep going"}<ArrowRight size={20} aria-hidden="true" /></Button>{at < sections.length - 1 && <p>Next: {sections[at + 1].title}</p>}</div>}
    {done && <section className="ck-section ck-end" data-section={sections.length}>{ending}</section>}
    <WordsDrawer open={drawer} onClose={() => setDrawer(false)} terms={terms} met={met} />
  </main>;
}

/** Every word in the course, with the ones you've opened first. */
export function WordsDrawer({ open, onClose, terms, met }: { open: boolean; onClose: () => void; terms: readonly Term[]; met: ReadonlySet<string> }) {
  const dialog = useRef<HTMLDialogElement>(null), heading = useId();
  useEffect(() => { const one = dialog.current; if (!one) return; if (open && !one.open) { if (one.showModal) one.showModal(); else one.setAttribute("open", ""); } if (!open && one.open) { if (one.close) one.close(); else one.removeAttribute("open"); } }, [open]);
  const sorted = [...terms].sort((a, b) => Number(met.has(b.id)) - Number(met.has(a.id)));
  return <dialog ref={dialog} className="ck-drawer" aria-labelledby={heading} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>{open && <div>
    <header><h2 id={heading}>Words in this course</h2><button type="button" className="ck-top-key" aria-label="Close words" onClick={onClose}><X size={24} aria-hidden="true" /></button></header>
    <WordList terms={sorted} met={met} />
  </div>}</dialog>;
}
export function WordList({ terms, met }: { terms: readonly Term[]; met?: ReadonlySet<string> }) {
  return <dl className="ck-words">{terms.map((term) => <div key={term.id} data-met={met?.has(term.id) || undefined}><dt>{term.word}</dt><dd><Rich flat>{term.means}</Rich>{term.more && <small><Rich flat>{term.more}</Rich></small>}</dd></div>)}</dl>;
}
