import { BrowseCatalog } from "../browse/BrowseCatalog";
import { useBrowseLocation } from "../browse/location";
import { Button, ChoiceGroup, TextField } from "../design/components";
import type { LearnerProfile, LearningHome, LearningMode } from "@brainbuilder/learning-model";
import { useState, type FormEvent } from "react";
import type { Course } from "@brainbuilder/courseware";
import type { Navigate } from "../lib/navigation";
import type { CustomLearningDraft, CustomLearningKind } from "../lib/custom-learning";
import { lessonModes } from "../lib/lesson-modes";

const pathKinds = [
  { value: "topic", label: "Topic" },
  { value: "book", label: "Book" },
  { value: "skill", label: "Skill" },
] as const;

type BrowsePageProps = {
  home: LearningHome;
  course: Course;
  session: LearnerProfile | null;
  navigation?: object;
  onCreateCustomLearning: (draft: CustomLearningDraft) => void;
  onNavigate: Navigate;
};

export function BrowsePage({
  home,
  course,
  session,
  navigation,
  onCreateCustomLearning,
  onNavigate,
}: BrowsePageProps) {
  const { state, update } = useBrowseLocation(navigation);
  return (
    <BrowseCatalog
      profile={session}
      home={home}
      course={course}
      state={state}
      onChange={update}
      onNavigate={onNavigate}
    >
      <PathBuilder onCreate={onCreateCustomLearning} />
    </BrowseCatalog>
  );
}

function PathBuilder({ onCreate }: { onCreate: BrowsePageProps["onCreateCustomLearning"] }) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<CustomLearningKind>("topic");
  const [mode, setMode] = useState<LearningMode>("visual");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const goal = title.trim();
    if (!goal) return;
    onCreate({ title: goal, kind, mode });
    setTitle("");
  }

  return (
    <form noValidate aria-label="Build custom learning path" onSubmit={submit}>
      <TextField
        label="Custom learning goal"
        placeholder="A book, topic, or skill"
        value={title}
        onChange={(event) => setTitle(event.currentTarget.value)}
        maxLength={120}
      />
      <div className="browse-kind">
        <p>Path type</p>
        <ChoiceGroup label="Path type" choices={pathKinds} value={kind} onChange={setKind} />
      </div>
      <div>
        <p>Lesson mode</p>
        <ChoiceGroup label="Lesson mode" choices={lessonModes} value={mode} onChange={setMode} />
      </div>
      <div className="browse-submit">
        <Button type="submit" disabled={!title.trim()}>
          Build custom path
        </Button>
        <p>Paths are saved on this device.</p>
      </div>
    </form>
  );
}
