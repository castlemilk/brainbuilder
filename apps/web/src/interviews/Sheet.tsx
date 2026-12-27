import type { ReactNode, Ref } from "react";
import { X } from "../design/icons/glyphs";
import { StepTube } from "../design/workshop/Machines";
import { closeLink, type Navigate } from "../lib/navigation";
import "../design/course/course.css";
import "../practice/practice.css";
import "../workbench/workbench.css";
import "./interviews.css";

/** A page with one thing on it, and a way out. */
export function Sheet({ back, steps, current, label, aside, onNavigate, children, ref }: { back: { href: string; label: string }; steps: number; current: number; label: string; aside?: ReactNode; onNavigate: Navigate; children: ReactNode; ref?: Ref<HTMLElement> }) {
  return <main id="main-content" className="ck-lesson iv-sheet" tabIndex={-1} ref={ref}>
    <header className="ck-top bb-on-surface"><a href={back.href} className="ck-top-key" aria-label={back.label} onClick={(event) => closeLink(event, onNavigate)}><X size={24} aria-hidden="true" /></a>
      <StepTube steps={steps} current={current} label={label} />{aside ?? <span />}</header>
    {children}
  </main>;
}
