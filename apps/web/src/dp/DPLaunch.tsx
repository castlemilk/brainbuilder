import { ArrowRight } from "../design/icons/glyphs";
import { ActionLink } from "../design/components";
import "./launch.css";

export function DynamicProgrammingLaunch({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="dp-launch" aria-label="Dynamic programming workshops">
      <div>
        <h2>Dynamic programming, one decision at a time</h2>
        <p>
          Learn to define a state, reuse earlier answers, and build a recurrence. Follow 16 workshops with 48
          challenges that grow from guided decisions to new cases.
        </p>
      </div>
      <ActionLink href="/courses/dynamic-programming" onNavigate={onNavigate}>
        Start the DP path <ArrowRight size={17} aria-hidden="true" />
      </ActionLink>
    </section>
  );
}
