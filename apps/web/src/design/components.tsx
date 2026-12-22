import { followLink } from "../lib/navigation";
import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import type { ActionVariant, Choice } from "@brainbuilder/design-system";
export { TextField } from "./TextField";
export { SearchField } from "./SearchField";
export { TaskCheck, HintDisclosure } from "./elements";
export { AnswerGroup, LessonPosition } from "./reference-components";

/** Gamma Button, adapted to Brainbuilder tokens and a stable label while busy. */
export function Button({ variant = "primary", loading = false, children, disabled, className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ActionVariant; loading?: boolean; ref?: Ref<HTMLButtonElement> }) {
  return <button {...props} type={type} className={`bb-button bb-button--${variant} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined}>
    {loading && <span className="bb-spinner" aria-hidden="true" />}{children}
  </button>;
}

/** Navigation stays an anchor, including modified clicks and new-tab behavior. */
export function ActionLink({ variant = "primary", onNavigate, children, className = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ActionVariant; onNavigate?: (href: string) => void }) {
  return <a {...props} className={`bb-button bb-button--${variant} ${className}`} onClick={event => {
    props.onClick?.(event);
    if (onNavigate) followLink(event, onNavigate);
  }}>{children}</a>;
}

/** Single choice. Gamma's arrow/Home/End selection model, with wrapping native buttons. */
export function ChoiceGroup<T extends string>({ label, choices, value, onChange, disabled = false }: { label: string; choices: readonly Choice<T>[]; value: T; onChange: (value: T) => void; disabled?: boolean }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function move(key: string, index: number) {
    const enabled = choices.map((choice,i) => !choice.disabled ? i : -1).filter(i => i >= 0);
    if (!enabled.length) return;
    const position = enabled.indexOf(index);
    const next = key === "Home" ? enabled[0] : key === "End" ? enabled.at(-1)! : enabled[(position + (key === "ArrowRight" || key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length];
    onChange(choices[next].value); buttons.current[next]?.focus();
  }
  return <div className="bb-choices" role="group" aria-label={label}>{choices.map((choice,index) => <button type="button" key={choice.value} ref={node => { buttons.current[index] = node; }} disabled={disabled || choice.disabled} aria-pressed={value === choice.value} onClick={() => onChange(choice.value)} onKeyDown={event => {
    if (["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(event.key)) { event.preventDefault(); move(event.key,index); }
  }}>{choice.label}</button>)}</div>;
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="bb-page-header"><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="bb-section"><h2>{title}</h2>{children}</section>;
}
export function LearningRow({ title, detail, href, onNavigate, children }: { title: string; detail: string; href?: string; onNavigate?: (href: string) => void; children?: ReactNode }) {
  return <div className="bb-learning-row"><div><h3>{title}</h3><p>{detail}</p></div>{href && <ActionLink href={href} onNavigate={onNavigate} variant="quiet" aria-label={`Open ${title}`}>Open</ActionLink>}{children}</div>;
}
