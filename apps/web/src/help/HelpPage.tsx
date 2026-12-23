import { copyText } from "../lib/outside";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LifeBuoy, Copy, ExternalLink, Eye } from "../design/icons/glyphs";
import {
  emptySupportDraft, helpArticles, helpCategories, screenStates, searchHelp,
  supportContactNote, supportDraftError, supportEmail, supportEmailUrl,
  supportPrivacyNote, supportReport, supportTopics, type HelpCategory, type SupportDraft,
} from "@brainbuilder/learning-model";
import { ActionLink, Button, ChoiceGroup, PageHeader, SearchField } from "../design/components";
import { AccountPage, SettingsRow } from "../settings/AccountLayout";
import { ScreenState, StateNotice } from "../states/ScreenState";
import "./help.css";

type Navigate = (path: string) => void;
const categories = helpCategories.map(({ id, label }) => ({ value: id, label }));

export function HelpPage({ page, onNavigate }: { page: string; onNavigate: Navigate }) {
  // These drafts live for the whole Help route so opening an article never resets a search or report.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HelpCategory>("all");
  const [draft, setDraft] = useState(emptySupportDraft);
  const [review, setReview] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const index = page === "index";
  const results = index ? searchHelp(query, category) : [];
  const article = helpArticles.find(a => a.id === page);

  function reset() {
    setQuery("");
    setCategory("all");
    search.current?.focus();
  }

  return (
    <AccountPage className="help-page" href={index ? "/settings" : "/help"}
      back={index ? "Settings" : "Help"} onNavigate={onNavigate}>
      {index ? <>
        <PageHeader title="Help" />
        <SearchField className="help-search" inputRef={search} label="Search help" clearLabel="Clear search"
          value={query} onChange={setQuery} placeholder="Search by question or topic" />
        <div className="account-filters">
          <ChoiceGroup label="Help category" choices={categories} value={category} onChange={setCategory} />
          <p role="status">{results.length} {results.length === 1 ? "article" : "articles"}</p>
        </div>
        {results.length ? (
          <ul className="account-list">
            {results.map(item => (
              <li key={item.id}>
                <SettingsRow title={item.title} detail={query.trim() ? item.summary : undefined}
                  href={`/help/${item.id}`} onNavigate={onNavigate} article />
              </li>
            ))}
          </ul>
        ) : <ScreenState kind="empty" {...screenStates.helpEmpty} action={{ label: "Show all help", onAction: reset }} />}
        <SettingsRow title="Prepare a support report" icon={LifeBuoy}
          href="/help/support" onNavigate={onNavigate} />
      </> : page === "support" ? (
        <SupportForm draft={draft} onChange={setDraft} review={review} onReview={setReview} />
      ) : article ? (
        <article className="help-article">
          <PageHeader title={article.title}>{article.summary}</PageHeader>
          {article.sections.map(section => (
            <section className="settings-section" key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          <div className="account-actions">
            <ActionLink href={article.action.webPath} onNavigate={onNavigate}>{article.action.label}</ActionLink>
            <ActionLink variant="quiet" href="/help/support" onNavigate={onNavigate}><LifeBuoy size={20} />Prepare a support report</ActionLink>
          </div>
        </article>
      ) : <>
        <PageHeader title="Help" />
        <ScreenState kind="error" title="Article unavailable"
          description="This help article could not be found. Return to Help to find another answer."
          action={{ label: "Show all help", href: "/help", onAction: () => { reset(); onNavigate("/help"); } }} />
      </>}
    </AccountPage>
  );
}

function SupportForm({ draft, onChange, review, onReview }: {
  draft: SupportDraft;
  onChange: (draft: SupportDraft) => void;
  review: boolean;
  onReview: (review: boolean) => void;
}) {
  const [error, setError] = useState("");
  const [copy, setCopy] = useState<"idle" | "copying" | "copied" | "unavailable">("idle");
  const happened = useRef<HTMLTextAreaElement>(null);
  const report = useRef<HTMLTextAreaElement>(null);
  const wasReview = useRef(review);
  const text = supportReport(draft, "Web");

  useEffect(() => {
    if (review !== wasReview.current) (review ? report : happened).current?.focus();
    wasReview.current = review;
  }, [review]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const message = supportDraftError(draft);
    setError(message);
    if (message) {
      happened.current?.focus();
      return;
    }
    setCopy("idle");
    onReview(true);
  }

  async function copyReport() {
    setCopy("copying");
    try {
      await copyText(text);
      setCopy("copied");
    } catch {
      report.current?.focus();
      report.current?.select();
      setCopy("unavailable");
    }
  }

  return <>
    <PageHeader title={review ? "Review report" : "Support"} />
    {review ? (
      <div className="account-form">
        <label className="help-field">
          Report text
          <textarea ref={report} readOnly value={text} rows={12} />
        </label>
        <div className="account-actions">
          <ActionLink href={supportEmailUrl(text)}><ExternalLink size={20} />Email report</ActionLink>
          <Button variant="quiet" onClick={copyReport} loading={copy === "copying"}><Copy size={20} />Copy report</Button>
          <Button variant="quiet" onClick={() => onReview(false)}>Edit report</Button>
          <Button variant="quiet" onClick={() => { onChange(emptySupportDraft()); onReview(false); }}>Clear report</Button>
        </div>
        {copy === "copied" && <StateNotice>Report copied. Nothing was sent.</StateNotice>}
        {copy === "unavailable" && (
          <StateNotice error role="status">Copy was unavailable. Select and copy the report text.</StateNotice>
        )}
      </div>
    ) : (
      <form className="account-form" noValidate onSubmit={submit}>
        <fieldset className="help-topics">
          <legend>Topic</legend>
          {supportTopics.map(topic => (
            <label key={topic}>
              <input type="radio" name="support-topic" checked={draft.topic === topic} onChange={() => onChange({ ...draft, topic })} />
              {topic}
            </label>
          ))}
        </fieldset>
        <div className="help-field">
          <label htmlFor="support-happened">What happened?</label>
          <textarea id="support-happened" ref={happened} value={draft.happened} maxLength={2000} rows={5}
            required aria-invalid={!!error} aria-describedby={error ? "support-error support-details" : "support-details"}
            onChange={e => { onChange({ ...draft, happened: e.target.value }); setError(""); }} />
          {error && <div id="support-error"><StateNotice error>{error}</StateNotice></div>}
          <p id="support-details">Include the screen and the steps that led to the problem. Up to 2,000 characters.</p>
        </div>
        <label className="help-field">
          What did you expect? (optional)
          <textarea value={draft.expected} maxLength={1000} rows={4}
            onChange={e => onChange({ ...draft, expected: e.target.value })} />
        </label>
        <div className="account-actions"><Button type="submit"><Eye size={20} />Review report</Button></div>
      </form>
    )}
    <footer className="help-notes">
      <p>{review ? supportContactNote : "Leaving Help discards your draft."}</p>
      <details>
        <summary>What’s included in the report?</summary>
        <p>{supportPrivacyNote}</p>
        <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
      </details>
    </footer>
  </>;
}
