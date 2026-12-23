import { ArrowLeft, ChevronRight, type LucideIcon, Check } from "../design/icons/glyphs";
import type { ReactNode } from "react";
import { ActionLink, Button } from "../design/components";
import "./settings.css";

type Destination = { href: string; onNavigate: (path: string) => void };

export function AccountPage({ href, back, onNavigate, className, children }: Destination & {
  back: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={`bb-page account-page ${className}`}>
      <ActionLink variant="quiet" className="account-back" href={href} onNavigate={onNavigate}>
        <ArrowLeft size={18} aria-hidden="true" />{back}
      </ActionLink>
      {children}
    </section>
  );
}

export function SettingsRow({ href, onNavigate, title, detail, icon: Icon, article = false }: Destination & {
  title: string;
  detail?: string;
  icon?: LucideIcon;
  article?: boolean;
}) {
  const Title = article ? "h2" : "strong";
  return (
    <ActionLink variant="quiet" className="settings-row" href={href} onNavigate={onNavigate}
      aria-label={article ? `Read ${title}` : undefined}>
      {Icon && <Icon size={21} aria-hidden="true" />}
      <div>
        <Title>{title}</Title>
        {detail && <small>{detail}</small>}
      </div>
      <ChevronRight size={20} aria-hidden="true" />
    </ActionLink>
  );
}

export function SaveActions({ saving, disabled, onCancel }: {
  saving: boolean;
  disabled: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="account-actions">
      <Button type="submit" loading={saving} disabled={disabled}><Check size={20} />Save changes</Button>
      <Button variant="quiet" disabled={saving} onClick={onCancel}>Cancel changes</Button>
    </div>
  );
}
