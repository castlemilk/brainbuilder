import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronRight, UserRound, Settings } from "../design/icons/glyphs";
import {
  learnerObjectives, profileValidation, toggleLearnerObjective,
  type LearnerProfile, type LearnerObjectiveId,
} from "@brainbuilder/learning-model";
import { ActionLink, Button, TextField } from "../design/components";
import { AccountPage } from "../settings/AccountLayout";
import { StateNotice } from "../states/ScreenState";
import "./profile.css";

type Props = {
  profile: LearnerProfile | null;
  notice: { text: string; error: boolean };
  initialEditing?: boolean;
  onSave: (profile: LearnerProfile) => void;
  onNavigate: (path: string) => void;
};

export function ProfilePage({ profile, notice, initialEditing = false, onSave, onNavigate }: Props) {
  const [editing, setEditing] = useState(initialEditing);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasEditing = useRef(false);
  const showForm = !profile || editing;

  useEffect(() => {
    if (editing || wasEditing.current) heading.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  return (
    <AccountPage className="profile-page" href="/" back="Home" onNavigate={onNavigate}>
      <header>
        <h1 ref={heading} tabIndex={-1}>
          {showForm ? profile ? "Edit your profile" : "Build your learning plan" : "Your profile"}
        </h1>
      </header>
      {notice.text && (!editing || notice.error) && (
        <StateNotice error={notice.error} role="status">{notice.text}</StateNotice>
      )}
      {showForm ? (
        <ProfileForm profile={profile}
          onSave={next => { onSave(next); setEditing(false); }}
          onCancel={() => profile ? setEditing(false) : onNavigate("/")}
        />
      ) : (
        <div className="profile-layout">
          <div>
            <div className="profile-identity">
              <span className="profile-initial" aria-hidden="true">
                {Array.from(profile.name)[0]?.toUpperCase() || <UserRound size={28} />}
              </span>
              <div><h2>{profile.name}</h2><p>{profile.email}</p></div>
            </div>
            <section className="profile-goals">
              <h2>Learning goals</h2>
              <ul>
                {learnerObjectives.filter(goal => profile.objectiveIds.includes(goal.id)).map(goal => (
                  <li key={goal.id}><Check size={22} aria-hidden="true" />{goal.label}</li>
                ))}
              </ul>
            </section>
          </div>
          <div className="profile-actions">
            <ActionLink href="/learn" onNavigate={onNavigate}>
              Continue learning<ArrowRight size={20} aria-hidden="true" />
            </ActionLink>
            <Button variant="quiet" onClick={() => setEditing(true)}>
              Edit profile<ChevronRight size={19} aria-hidden="true" />
            </Button>
            <ActionLink variant="quiet" href="/progress" onNavigate={onNavigate}>
              View progress<ChevronRight size={19} aria-hidden="true" />
            </ActionLink>
          </div>
        </div>
      )}
      <footer className="profile-footer">
        {!notice.text && <p>Profile details stay on this device.</p>}
        <ActionLink variant="quiet" href="/settings" onNavigate={onNavigate}><Settings size={20} />Settings</ActionLink>
      </footer>
    </AccountPage>
  );
}

type ProfileFormProps = Pick<Props, "profile" | "onSave"> & { onCancel: () => void };

function ProfileForm({ profile, onSave, onCancel }: ProfileFormProps) {
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [objectives, setObjectives] = useState<LearnerObjectiveId[]>(profile?.objectiveIds ?? ["algorithms"]);
  const [error, setError] = useState<ReturnType<typeof profileValidation>>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const id = useId();

  function submit(event: FormEvent) {
    event.preventDefault();
    const issue = profileValidation(name, email);
    setError(issue);
    if (issue) {
      (issue.field === "name" ? nameInput : emailInput).current?.focus();
      return;
    }
    onSave({ name: name.trim(), email: email.trim(), objectiveIds: objectives });
  }

  return (
    <form className="account-form" aria-label={profile ? "Edit profile" : "Learning plan"} noValidate onSubmit={submit}>
      <div className="profile-fields">
        <TextField label="Name" inputRef={nameInput} value={name} required maxLength={80} autoComplete="name"
          onChange={event => { setName(event.target.value); if (error?.field === "name") setError(null); }}
          aria-invalid={error?.field === "name"} aria-describedby={error?.field === "name" ? id : undefined}
          placeholder="Your name" />
        <TextField label="Email" inputRef={emailInput} type="email" value={email} required maxLength={254}
          onChange={event => { setEmail(event.target.value); if (error?.field === "email") setError(null); }}
          aria-invalid={error?.field === "email"} aria-describedby={error?.field === "email" ? id : undefined}
          autoComplete="email" placeholder="learner@example.com" />
      </div>
      {error && <div id={id}><StateNotice error>{error.message}</StateNotice></div>}
      <fieldset className="profile-options">
        <legend>Choose one or more goals</legend>
        <div className="account-options">
          {learnerObjectives.map(goal => {
            const selected = objectives.includes(goal.id);
            return (
              <button key={goal.id} type="button" aria-label={`${goal.label} objective`} aria-pressed={selected}
                className="account-option" onClick={() => setObjectives(previous => toggleLearnerObjective(previous, goal.id))}>
                <span className="profile-check" aria-hidden="true">{selected && <Check size={18} />}</span>
                <strong>{goal.label}</strong>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="account-actions">
        <Button type="submit" disabled={!name.trim() || !email.trim()}>
          {profile ? "Save changes" : "Build learning plan"}
        </Button>
        <Button variant="quiet" onClick={onCancel}>{profile ? "Cancel changes" : "Explore without a plan"}</Button>
      </div>
    </form>
  );
}
