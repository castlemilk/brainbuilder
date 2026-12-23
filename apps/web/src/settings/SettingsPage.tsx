import { useState } from "react";
import { Bell, CircleHelp, Compass, Orbit, UserRound } from "../design/icons/glyphs";
import { motionOptions } from "@brainbuilder/learning-model";
import { PageHeader } from "../design/components";
import { StateNotice } from "../states/ScreenState";
import { AccountPage, SaveActions, SettingsRow } from "./AccountLayout";
import { usePreferences } from "./Preferences";

export function SettingsPage({ preferencesPage = false, onNavigate }: {
  preferencesPage?: boolean;
  onNavigate: (path: string) => void;
}) {
  const { preferences, notice } = usePreferences();
  const current = motionOptions.find(option => option.value === preferences.motion)!;
  if (preferencesPage) {
    return (
      <AccountPage className="settings-page" href="/settings" back="Settings" onNavigate={onNavigate}>
        <AnimationPreferences onCancel={() => onNavigate("/settings")} />
      </AccountPage>
    );
  }
  return (
    <AccountPage className="settings-page" href="/" back="Home" onNavigate={onNavigate}>
      <PageHeader title="Settings" />
      {notice && <StateNotice error role="status">{notice}</StateNotice>}
      <nav className="settings-links" aria-label="Settings">
        <SettingsRow title="Profile and goals" icon={UserRound} href="/profile" onNavigate={onNavigate} />
        <SettingsRow title="For you interests" icon={Compass} href="/feed?interests=1" onNavigate={onNavigate} />
        <SettingsRow title="Animation preferences" detail={current.label}
          icon={Orbit} href="/settings/preferences" onNavigate={onNavigate} />
        <SettingsRow title="Notifications and reminders" icon={Bell} href="/notifications" onNavigate={onNavigate} />
        <SettingsRow title="Help and support" icon={CircleHelp} href="/help" onNavigate={onNavigate} />
      </nav>
    </AccountPage>
  );
}

function AnimationPreferences({ onCancel }: { onCancel: () => void }) {
  const { preferences, notice, save } = usePreferences();
  const [motion, setMotion] = useState(preferences.motion);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const dirty = motion !== preferences.motion;
  async function submit() {
    setSaving(true);
    try { setSaved(await save({ ...preferences, motion })); }
    finally { setSaving(false); }
  }

  return <>
    <PageHeader title="Motion" />
    <form className="account-form" onSubmit={event => { event.preventDefault(); void submit(); }}>
      <fieldset disabled={saving} className="account-options">
        <legend className="sr-only">Animation preference</legend>
        {motionOptions.map(option => (
          <label className="account-option" key={option.value}>
            <input type="radio" name="motion" value={option.value} checked={motion === option.value}
              onChange={() => { setMotion(option.value); setSaved(false); }} />
            <span><strong>{option.label}</strong><small>{option.description}</small></span>
          </label>
        ))}
      </fieldset>
      <SaveActions disabled={!dirty && !notice} saving={saving} onCancel={onCancel} />
      {notice ? <StateNotice error role="status">{notice}</StateNotice> :
        saved && !dirty && <StateNotice>Preferences saved on this device.</StateNotice>}
    </form>
  </>;
}
