import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "../design/icons/glyphs";
import {
  storyCarouselPages,
  type Storyboard,
  type StoryVisual,
} from "@brainbuilder/learning-model";
import { useCarousel } from "./useCarousel";

type StoryProps = {
  story: Storyboard;
  answer?: string;
  question?: string;
};

function repeatsText(visual: StoryVisual, text: string) {
  if (visual.kind !== "statement" || visual.items.length !== 1) return false;
  const [line] = visual.items;
  return line === text || (line.endsWith("…") && text.startsWith(line.slice(0, -1)));
}

export function StoryPlayer(props: StoryProps) {
  // A changed script starts a fresh path, including imported revisions.
  const { story } = props;
  return <StoryCarousel key={`${story.id}:${story.revision}`} {...props} />;
}

function StoryCarousel({ story, answer, question }: StoryProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { pages, complete } = useMemo(() => {
    const result = storyCarouselPages(story, answers, answer);
    // Generated stories animate a question into its explanation. In a
    // reader-paced carousel the card already supplies that first frame.
    const [first, second] = result.pages;
    if (
      question && first?.kind === "explain" && second?.kind === "explain" &&
      repeatsText(first.visual, question) && first.caption === second.caption &&
      first.title === second.title
    ) {
      return { ...result, pages: result.pages.slice(1) };
    }
    return result;
  }, [story, answers, answer, question]);
  const { track, page, go: showPage, onScroll } = useCarousel(pages.length);
  const focusPage = useRef(false);
  const headings = useRef(new Map<string, HTMLHeadingElement>());
  useLayoutEffect(() => {
    if (!focusPage.current) return;
    focusPage.current = false;
    headings.current
      .get(`${pages[page]?.kind}:${pages[page]?.id}`)
      ?.focus({ preventScroll: true });
  }, [page, answers, pages]);
  function go(index: number) {
    focusPage.current = true;
    showPage(index);
  }
  return (
    <section
      className="stream-story"
      aria-label={`${story.title} guided carousel`}
      aria-roledescription="carousel"
    >
      <div
        className="story-carousel-track"
        ref={track}
        data-testid="story-carousel-track"
        onScroll={onScroll}
      >
        {pages.map((item, index) => (
          <div
            key={`${item.kind}:${item.id}`}
            className="story-carousel-page"
            role="group"
            aria-roledescription="slide"
            aria-label={item.title}
            aria-hidden={index !== page}
            inert={index !== page}
          >
            <h4
              className="story-page-title"
              tabIndex={-1}
              ref={(node) => {
                if (node) headings.current.set(`${item.kind}:${item.id}`, node);
                else headings.current.delete(`${item.kind}:${item.id}`);
              }}
            >
              {item.title}
            </h4>
            {item.kind === "checkpoint" ? (
              <div className="story-checkpoint">
                <h3>{item.prompt}</h3>
                <div className="story-options">
                  {item.options.map((option) => (
                    <button
                      key={option.id}
                      disabled={!!item.selected}
                      aria-pressed={item.selected?.id === option.id}
                      onClick={() =>
                        setAnswers((current) =>
                          current[item.id]
                            ? current
                            : { ...current, [item.id]: option.id },
                        )
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {item.selected ? (
                  <div className="story-answer" role="status">
                    <strong>
                      {item.selected.correct
                        ? "That follows the idea."
                        : "Here’s the connection."}
                    </strong>
                    <p>{item.selected.feedback}</p>
                  </div>
                ) : (
                  <p className="story-format-note">
                    Make a prediction to explore what happens next.
                  </p>
                )}
              </div>
            ) : (
              <>
                {item.kind === "explain" && !repeatsText(item.visual, item.caption) && (
                  <div className={`story-stage ${item.visual.kind}`}>
                    {item.visual.items.map((text, i) => (
                      <div key={i} data-emphasis={i === item.visual.emphasis}>
                        {item.visual.kind === "steps" && <span>{i + 1}</span>}
                        <strong>{text}</strong>
                      </div>
                    ))}
                  </div>
                )}
                <p className="story-caption">{item.caption}</p>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="story-controls">
        <button
          className="micro-button quiet"
          disabled={page === 0}
          onClick={() => go(page - 1)}
        >
          <ChevronLeft size={18} /> Previous
        </button>
        <span
          className="story-pagination"
          role="status"
          aria-label="Carousel position"
        >
          {page + 1} / {pages.length}
          {!complete ? " · more after your prediction" : ""}
        </span>
        {page === pages.length - 1 && complete ? (
          <button
            className="micro-button quiet"
            onClick={() => {
              setAnswers({});
              go(0);
            }}
          >
            <RotateCcw size={16} /> Start again
          </button>
        ) : (
          <button
            className="micro-button primary"
            disabled={page === pages.length - 1}
            onClick={() => go(page + 1)}
          >
            Next <ChevronRight size={18} />
          </button>
        )}
      </div>
    </section>
  );
}
