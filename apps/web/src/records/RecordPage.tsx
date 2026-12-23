import { ArrowLeft, ArrowRight } from "../design/icons/glyphs";
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ActionLink, ChoiceGroup } from "../design/components";
import { ScreenState } from "../states/ScreenState";
import { followLink } from "../lib/navigation";
import "./record-page.css";

type Route = { href: string; label: string };
type Navigation = { onNavigate: (href: string) => void };

export function RecordLink({
  onNavigate,
  ...props
}: Navigation & Omit<ComponentPropsWithoutRef<"a">, "onClick"> & { href: string }) {
  return <a {...props} onClick={(event) => followLink(event, onNavigate)} />;
}

export function RecordAction({ label, href, onNavigate }: Route & Navigation) {
  return (
    <ActionLink href={href} onNavigate={onNavigate}>
      {label}
      <ArrowRight size={19} aria-hidden="true" />
    </ActionLink>
  );
}

export function RecordUnavailable({ title, onNavigate }: Navigation & { title: string }) {
  return (
    <ScreenState
      kind="error"
      title={title}
      description="We couldn’t read some practice records. Your existing data is preserved."
      action={{ label: "Open Help", href: "/help/your-data", onAction: () => onNavigate("/help/your-data") }}
    />
  );
}

export function RecordDetails({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="record-details">
      <summary>{label}</summary>
      {children}
    </details>
  );
}

export function IdeaLink({
  title,
  detail,
  label,
  href,
  onNavigate,
}: Route &
  Navigation & {
    title: string;
    detail: string;
  }) {
  return (
    <li>
      <RecordLink className="record-row" href={href} onNavigate={onNavigate} aria-label={`${label}: ${title}`}>
        <div className="record-row-copy">
          <h2>{title}</h2>
          <span>{detail}</span>
        </div>
        <ArrowRight size={20} aria-hidden="true" />
      </RecordLink>
    </li>
  );
}

export function RecordTabs({
  label,
  items,
  onNavigate,
}: {
  label: string;
  items: (Route & { active: boolean })[];
} & Navigation) {
  return (
    <nav className="bb-tabs" aria-label={label}>
      {items.map((item) => (
        <RecordLink
          key={item.href}
          href={item.href}
          onNavigate={onNavigate}
          aria-current={item.active ? "page" : undefined}
        >
          {item.label}
        </RecordLink>
      ))}
    </nav>
  );
}

export function RecordPage({
  className,
  back,
  title,
  viewKey,
  onNavigate,
  children,
}: Navigation & {
  className: string;
  back?: Route;
  title: string;
  viewKey?: string;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Only a new screen should take focus. A date, budget or subject change
  // should keep the focus on the control that initiated it.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [viewKey]);
  const destination = back ?? { href: "/progress", label: "Back to progress" };
  return (
    <section className={`bb-page record-page ${className}`}>
      <RecordLink className="bb-back" href={destination.href} onNavigate={onNavigate}>
        <ArrowLeft size={18} aria-hidden="true" />
        {destination.label}
      </RecordLink>
      <header>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
      </header>
      {children}
    </section>
  );
}

export function RecordAmounts<T extends number>({
  label,
  values,
  format,
  value,
  onChange,
}: {
  label: string;
  values: readonly T[];
  format: (amount: T) => string;
  value: number;
  onChange: (amount: T) => void;
}) {
  return (
    <ChoiceGroup
      label={label}
      choices={values.map((amount) => ({ value: String(amount), label: format(amount) }))}
      value={String(value)}
      onChange={(next) => {
        const amount = values.find((n) => String(n) === next);
        if (amount !== undefined) onChange(amount);
      }}
    />
  );
}

export function SubjectSelector({
  value,
  subjects,
  onChange,
}: {
  value: string;
  subjects: string[];
  onChange: (subject: string) => void;
}) {
  const id = useId();
  return (
    <div className="bb-subject">
      <label htmlFor={id}>Subject</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {[...new Set(["All subjects", ...subjects, value])].map((subject) => (
          <option key={subject}>{subject}</option>
        ))}
      </select>
    </div>
  );
}

/** Keep scheduled reviews and local day boundaries up to date across tabs. */
export function useRecordTime() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return now;
}
