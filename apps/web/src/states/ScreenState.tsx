import type { ReactNode } from "react";
import { ActionLink, Button } from "../design/components";
import "./states.css";

export type StateAction = { label: string; href?: string; onAction?: () => void };

function Action({ action, primary = false }: { action: StateAction; primary?: boolean }) {
  const variant = primary ? "primary" : "quiet";
  if (action.href) {
    return <ActionLink variant={variant} href={action.href} onNavigate={action.onAction}>{action.label}</ActionLink>;
  }
  return <Button variant={variant} onClick={action.onAction}>{action.label}</Button>;
}

type ScreenStateProps = {
  kind: "empty" | "loading" | "error";
  title: string;
  description: string;
  action?: StateAction;
  secondary?: StateAction;
  headingLevel?: 1 | 2 | 3;
  children?: ReactNode;
};

export function ScreenState({ kind, title, description, action, secondary, headingLevel = 2, children }: ScreenStateProps) {
  const Heading = `h${headingLevel}` as const;
  const role = kind === "loading" ? "status" : kind === "error" ? "alert" : undefined;
  return (
    <section className={`screen-state screen-state-${kind}`} aria-busy={kind === "loading" || undefined}>
      {children}
      <div className="state-copy" role={role}>
        <Heading>{title}</Heading>
        <p>{description}</p>
      </div>
      {kind === "loading" && (
        <div className="state-skeleton" aria-hidden="true">
          {[0, 1, 2].map(i => <div key={i}><span /><span /></div>)}
        </div>
      )}
      {(action || secondary) && (
        <div className="state-actions">
          {action && <Action action={action} primary />}
          {secondary && <Action action={secondary} />}
        </div>
      )}
    </section>
  );
}

export function StateNotice({ title, children, action, error = false, role }: {
  title?: string;
  children: ReactNode;
  action?: StateAction;
  error?: boolean;
  role?: "status" | "alert";
}) {
  return (
    <div className="state-notice" data-tone={error ? "error" : "status"} role={role ?? (error ? "alert" : "status")}>
      {title && <strong>{title}</strong>}
      <p>{children}</p>
      {action && <Action action={action} />}
    </div>
  );
}
