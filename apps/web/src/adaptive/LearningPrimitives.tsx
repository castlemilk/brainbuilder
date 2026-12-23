import { Check, Info, TriangleAlert } from "../design/icons/glyphs";
import { useEffect, type TextareaHTMLAttributes, type ReactNode, type RefObject } from "react";
import type { MicroLesson, PlanMinutes } from "@brainbuilder/learning-model";

export const sessionDurations: PlanMinutes[] = [2, 5, 10];
export function DurationPicker({ value, onChange }: { value: PlanMinutes; onChange: (value: PlanMinutes) => void }) {
  return (
    <div className="micro-duration" role="group" aria-label="Session length">
      {sessionDurations.map((minutes) => (
        <button key={minutes} aria-pressed={value === minutes} onClick={() => onChange(minutes)}>
          {minutes} min
        </button>
      ))}
    </div>
  );
}

export function SubjectPicker({
  value,
  onChange,
  lessons,
  label = "Subject",
}: {
  value: string;
  onChange: (value: string) => void;
  lessons: MicroLesson[];
  label?: string;
}) {
  return (
    <label className="micro-subject-label">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {["All subjects", ...new Set(lessons.map((lesson) => lesson.subject))].map((subject) => (
          <option key={subject}>{subject}</option>
        ))}
      </select>
    </label>
  );
}

export function LearningNotice({
  children,
  tone = "info",
  id,
}: {
  children: ReactNode;
  tone?: "info" | "success" | "error";
  id?: string;
}) {
  const Icon = tone === "error" ? TriangleAlert : tone === "success" ? Check : Info;
  return (
    <div id={id} className={`micro-notice ${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function LearningTextarea({
  fieldRef,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { fieldRef: RefObject<HTMLTextAreaElement | null> }) {
  useEffect(() => {
    const element = fieldRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(480, Math.max(160, element.scrollHeight))}px`;
  }, [fieldRef, props.value]);
  return (
    <textarea {...props} ref={fieldRef} className={`micro-textarea resize-none ${props.className ?? ""}`} />
  );
}
