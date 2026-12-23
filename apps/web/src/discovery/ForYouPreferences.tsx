import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "../design/icons/glyphs";
import {
  emptyFeedProfile,
  feedProfileKey,
  readFeedProfile,
  feedInterests,
  type FeedProfile,
  type StreamCourse,
} from "@brainbuilder/learning-model";

const temporary = "Your preferences are available for this visit. This browser could not save them.";
const unreadable = "Saved interests couldn’t be read. Changes will last for this visit only.";

type Snapshot = {
  profile: FeedProfile;
  raw: string | null | undefined;
  notice: string;
};

// A visit-only change survives navigation until the saved record itself changes.
let unsaved: Snapshot | undefined;

function loadProfile(): Snapshot {
  let raw: string | null | undefined;
  try {
    raw = localStorage.getItem(feedProfileKey);
  } catch {
    // Restricted browsers may deny reads altogether.
  }
  if (unsaved && unsaved.raw === raw) return unsaved;
  unsaved = undefined;
  try {
    if (raw === undefined) return { profile: emptyFeedProfile(), raw, notice: unreadable };
    if (raw === null) return { profile: emptyFeedProfile(), raw, notice: "" };
    const value = JSON.parse(raw);
    if (value?.version === 1) return { profile: readFeedProfile(value), raw, notice: "" };
  } catch {
    // Keep the original untouched if the data is damaged.
  }
  return { profile: emptyFeedProfile(), raw, notice: unreadable };
}

type InterestEdits = Record<string, boolean>;

function applyInterests(current: string[], edits: InterestEdits) {
  const selected = new Set(current);
  for (const [id, checked] of Object.entries(edits)) {
    if (checked) selected.add(id);
    else selected.delete(id);
  }
  return selected;
}

export type SaveProfile = (edit: (current: FeedProfile) => FeedProfile) => void;

export function useFeedProfile() {
  const [snapshot, setSnapshot] = useState(loadProfile);
  const { profile, notice } = snapshot;

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === feedProfileKey || event.key === null) setSnapshot(loadProfile());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // A change from another tab may already be stored before its event arrives.
  const save: SaveProfile = (edit) => {
    const current = loadProfile();
    const next = edit(current.profile);
    if (next === current.profile) {
      if (current.raw !== snapshot.raw) setSnapshot(current);
      return;
    }
    if (current.notice !== unreadable) {
      try {
        const raw = JSON.stringify(next);
        localStorage.setItem(feedProfileKey, raw);
        unsaved = undefined;
        setSnapshot({ profile: next, raw, notice: "" });
        return;
      } catch {
        // Write failures are retryable if the stored record is still readable.
      }
    }
    unsaved = { profile: next, raw: current.raw, notice: current.notice || temporary };
    setSnapshot(unsaved);
  };
  return { profile, save, notice };
}

export function InterestPicker({
  courses,
  profile,
  onSave,
  onCancel,
}: {
  courses: StreamCourse[];
  profile: FeedProfile;
  onSave: SaveProfile;
  onCancel: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const options = feedInterests(courses);
  const [edits, setEdits] = useState<InterestEdits>({});
  const selected = applyInterests(profile.interests, edits);
  function submit() {
    onSave((current) => {
      const interests = [...applyInterests(current.interests, edits)];
      return readFeedProfile({ ...current, interests, configured: true });
    });
  }
  const [deeper, setDeeper] = useState(profile.interests.some((id) => id.startsWith("course:")));
  return (
    <section className="feed-interests" aria-labelledby="interest-heading">
      <h2 ref={heading} tabIndex={-1} id="interest-heading">
        What would you like to explore?
      </h2>
      <p>Choose the subjects you want to see more often.</p>
      {["Subjects", "Go deeper"].map((group) => (
        <fieldset key={group}>
          <legend>
            {group === "Go deeper" ? (
              <button
                type="button"
                className="interest-disclosure"
                aria-expanded={deeper}
                onClick={() => setDeeper((value) => !value)}
              >
                Go deeper <ChevronDown size={18} aria-hidden="true" />
              </button>
            ) : (
              group
            )}
          </legend>
          {(group !== "Go deeper" || deeper) && (
            <div className="interest-options">
              {options
                .filter((o) => o.group === group)
                .map((option) => (
                  <label key={option.id}>
                    <input
                      type="checkbox"
                      checked={selected.has(option.id)}
                      onChange={(event) => setEdits({ ...edits, [option.id]: event.currentTarget.checked })}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
            </div>
          )}
        </fieldset>
      ))}
      <p className="feed-local-note">Your choices stay on this device.</p>
      <div className="interest-actions">
        <button className="micro-button primary" onClick={submit}>
          {selected.size ? "Save my picks" : "Show all subjects"}
          <ArrowRight size={16} />
        </button>
        <button className="micro-button quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}
