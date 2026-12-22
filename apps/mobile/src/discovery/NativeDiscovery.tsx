import { redKey, redKeyInk } from "../design/learning-theme";
import { useLearningAppearance } from "../design/learning-theme";
import { ConceptArtwork } from "../components/ConceptArtwork";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  useWindowDimensions,
  type ViewToken,
} from "react-native";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import {
  createForYouFeed,
  forYouSession,
  resetForYouSession,
  emptyFeedProfile,
  emptyAdaptiveState,
  feedInterests,
  feedFeedback,
  feedSeen,
  type FeedProfile,
  type AdaptiveState,
  type RecommendedEntry,
  longCourseStream,
  microLessons,
  microStreamCourses,
  storyCarouselPages,
  streamFormats,
  streamInventory,
  streamPage,
  labForLesson,
  labDetails,
  type Storyboard,
  type StreamCourse,
  type StreamEntry,
  type StreamLesson,
} from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { NativeGame } from "../adaptive/NativeMicroLearning";
import { loadNativeLearning } from "../adaptive/storage";
import { loadNativeFeed, saveNativeFeed } from "./feed-storage";
type Personalization = {
  profile: FeedProfile;
  state: AdaptiveState;
  save: (p: FeedProfile) => void;
};
const streamBookmarks = new Map<string, { index: number; review: boolean }>();
const units = longCourseStream(
  buildAlgorithmsDataStructuresCourse(),
  "Software engineering",
);
function useTheme() {
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const color = useMemo(() => ({ paper: theme.canvas, surface: theme.surface, ink: theme.ink, muted: theme.muted, line: theme.divider, boundary: theme.boundary, action: theme.action, soft: theme.selection, onAction: theme.onAction }), [theme]);
  return { color, styles: useMemo(() => makeStyles(color, displayFont, fontScale), [color, displayFont, fontScale]) };
}
function Text(props: ComponentProps<typeof RNText>) { const { fontScale } = useWindowDimensions(); return <RNText key={fontScale} {...props} />; }
function FeedArtwork({ lesson }: { lesson: StreamLesson }) {
  const { styles } = useTheme();
  return lesson.lessonId === "binary-search-window" ? <ConceptArtwork art="selection" style={styles.art} /> : <LearningArtwork art={lesson.art} thumbnail style={styles.art} />;
}
function Button({
  title,
  onPress,
  disabled = false,
  primary = false,
  checked,
  expanded,
  quiet = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  checked?: boolean;
  expanded?: boolean;
  quiet?: boolean;
}) {
  const { styles } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: checked, expanded }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button, quiet && styles.quietButton,
        primary && styles.primary, checked && styles.selectedButton,
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText, checked && styles.selectedButtonText, quiet && styles.quietButtonText]}>
        {title}
      </Text>
    </Pressable>
  );
}
export type NativeDiscoveryLocation = { mode: "for-you" | "discover" | "courses"; selected?: string; interests?: boolean };
export function NativeDiscovery({
  onLesson,
  onCourses,
  initialLocation,
  onLocationChange,
}: {
  onLesson: (lesson: StreamLesson) => void;
  onCourses: () => void;
  initialLocation?: NativeDiscoveryLocation;
  onLocationChange?: (location: NativeDiscoveryLocation) => void;
}) {
  const { styles } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const [lessons, setLessons] = useState(microLessons);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<NativeDiscoveryLocation["mode"]>(initialLocation?.mode ?? "for-you");
  const [profile, setProfile] = useState(emptyFeedProfile);
  const [state, setState] = useState(emptyAdaptiveState);
  const [editing, setEditing] = useState(initialLocation?.interests ?? false);
  const [mix, setMix] = useState(0);
  const [feedNotice, setFeedNotice] = useState("");
  function save(profile: FeedProfile) {
    setProfile(profile);
    void saveNativeFeed(profile).catch(() =>
      setFeedNotice(
        "Preferences are available for this visit. This device could not save them.",
      ),
    );
  }
  const [selected, setSelected] = useState<string | undefined>(initialLocation?.selected);
  useEffect(() => { onLocationChange?.({ mode, selected }); }, [mode, selected, onLocationChange]);
  useEffect(() => {
    let live = true;
    Promise.all([loadNativeLearning(), loadNativeFeed()])
      .then(([data, preferences]) => {
        if (live) {
          setLessons([...microLessons, ...data.custom]);
          setState(data.state);
          setProfile(preferences);
          setEditing(!preferences.configured || !!initialLocation?.interests);
          setNotice(data.recoveryNotice ?? "");
        }
      })
      .catch(() => {
        if (live)
          setNotice(
            "Saved material could not load. Starter courses remain available.",
          );
      })
      .finally(() => {
        if (live) setReady(true);
      });
    return () => {
      live = false;
    };
  }, []);
  const courses = useMemo(
    () => [...microStreamCourses(lessons), ...units],
    [lessons],
  );
  const choose = (course?: StreamCourse) => {
    setSelected(course?.id);
    setMode("discover");
  };
  return (
    <View style={[styles.root, width >= 768 && { paddingLeft: 112 }]}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>
          {mode === "courses"
            ? "Follow a thread."
            : selected
              ? courses.find((c) => c.id === selected)?.title
              : mode === "for-you"
                ? "For you."
                : "One more idea."}
        </Text>
        <View style={styles.row}>
          <Button
            title="For you"
            onPress={() => {
              setMode("for-you");
              setSelected(undefined);
            }}
            checked={mode === "for-you"}
          />
          <Button
            title="Explore"
            onPress={() => choose()}
            checked={mode === "discover" && !selected}
          />
          <Button
            title="Courses"
            onPress={() => setMode("courses")}
            checked={mode === "courses"}
          />
        </View>
      </View>
      {feedNotice ? (
        <Text accessibilityRole="alert" style={styles.muted}>
          {feedNotice}
        </Text>
      ) : null}
      {notice ? (
        <Text accessibilityRole="alert" style={styles.muted}>
          {notice}
        </Text>
      ) : null}
      {!ready ? (
        <Text style={styles.muted}>Loading saved learning…</Text>
      ) : mode === "courses" ? (
        <FlatList
          data={courses}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <LearningArtwork art={item.lessons[0].art} thumbnail />
              <Text style={styles.meta}>{item.lessons.length} ideas</Text>
              <Text accessibilityRole="header" style={styles.title}>
                {item.title}
              </Text>
              <Text style={styles.body}>{item.summary}</Text>
              <Button
                title="Scroll this course"
                primary
                onPress={() => choose(item)}
              />
            </View>
          )}
          ListFooterComponent={
            <Button title="Open course library" onPress={onCourses} />
          }
        />
      ) : (
        <>
          {mode === "for-you" && (
            <View style={styles.header}>
              <Button title="Your interests" quiet onPress={() => setEditing(true)} />
            </View>
          )}
          <NativeStream
            key={`${mode}:${selected ?? "discover"}:${mix}`}
            personalization={
              mode === "for-you" ? { profile, state, save } : undefined
            }
            paused={mode === "for-you" && editing}
            courses={courses}
            selected={selected}
            onCourse={choose}
            onLesson={onLesson}
          />
        </>
      )}
      {ready && mode === "for-you" && editing && (
        <NativeInterests
          courses={courses}
          profile={profile}
          onSave={(interests) => {
            resetForYouSession();
            save({ ...profile, interests, configured: true });
            setMix((m) => m + 1);
            setEditing(false);
          }}
          onClose={() => {
            if (!profile.configured) save({ ...profile, configured: true });
            setEditing(false);
          }}
        />
      )}
    </View>
  );
}
export function NativeStream({
  courses,
  selected,
  personalization,
  paused = false,
  onCourse,
  onLesson,
}: {
  courses: StreamCourse[];
  selected?: string;
  personalization?: Personalization;
  paused?: boolean;
  onCourse: (c?: StreamCourse) => void;
  onLesson: (l: StreamLesson) => void;
}) {
  const { styles } = useTheme();
  const [session] = useState(() =>
    personalization
      ? forYouSession(courses, personalization.profile)
      : undefined,
  );
  const [recommender] = useState(
    () => session?.feed ?? createForYouFeed(courses),
  );
  function page(
    cursor: number,
    size: number,
    courseId?: string,
    review = false,
  ) {
    return personalization
      ? recommender.page(
          cursor,
          size,
          personalization.profile,
          personalization.state,
        )
      : streamPage(courses, cursor, size, courseId, review);
  }
  const bookmarkKey = selected ?? courses.map((c) => c.id).join("|");
  const bookmark = useRef(
    (session
      ? {
          index: Math.max(session.index, recommender.startIndex),
          review: false,
        }
      : streamBookmarks.get(bookmarkKey)) ?? {
      index: 0,
      review: false,
    },
  ).current;
  const [entries, setEntries] = useState(() =>
    page(bookmark.index, 6, selected, bookmark.review),
  );
  const [review, setReview] = useState(bookmark.review);
  const [active, setActive] = useState(bookmark.index);
  useEffect(() => {
    if (session && active >= 0) session.index = active;
    if (active >= 0 && !personalization)
      streamBookmarks.set(bookmarkKey, { index: active, review });
  }, [bookmarkKey, active, review]);
  const lastSeen = useRef<string | undefined>(undefined);
  useEffect(() => {
    const entry = entries.find((e) => e.index === active);
    if (paused || !entry || lastSeen.current === entry.key || !personalization)
      return;
    lastSeen.current = entry.key;
    personalization.save(feedSeen(personalization.profile, entry));
  }, [active, entries, personalization, paused]);
  const viewability = useRef({ itemVisiblePercentThreshold: 0 }).current;
  const activeRef = useRef(0);
  activeRef.current = active;
  const [game, setGame] = useState<StreamLesson | null>(null);
  const total = streamInventory(courses, selected).length;
  const atEnd =
    !!selected && !review && (entries.at(-1)?.index ?? -1) + 1 >= total;
  function more() {
    setEntries((current) => {
      const all = [
        ...current,
        ...page((current.at(-1)?.index ?? -1) + 1, 6, selected, review),
      ];
      return all.length > 24 && activeRef.current > all[6].index
        ? all.slice(6)
        : all;
    });
  }
  const visible = useRef(
    ({ viewableItems }: { viewableItems: ViewToken<StreamEntry>[] }) => {
      const item = viewableItems[0]?.item;
      setActive(item?.index ?? -1);
    },
  ).current;
  return (
    <>
      <FlatList
        data={entries}
        keyExtractor={(e) => e.key}
        renderItem={({ item }) => (
          <NativeCard
            entry={item}
            personalization={personalization}
            onGame={() => setGame(item.lesson)}
            onCourse={() => onCourse(item.course)}
            onLesson={() => onLesson(item.lesson)}
          />
        )}
        contentContainerStyle={styles.list}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        onViewableItemsChanged={visible}
        viewabilityConfig={viewability}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onEndReached={() => {
          if (!atEnd) more();
        }}
        onEndReachedThreshold={0.7}
        ListHeaderComponent={
          (entries[0]?.index ?? 0) >
          (personalization ? recommender.startIndex : 0) ? (
            <Button
              title="Earlier cards"
              onPress={() =>
                setEntries((current) =>
                  [
                    ...page(
                      Math.max(0, current[0].index - 6),
                      Math.min(6, current[0].index),
                      selected,
                      review,
                    ),
                    ...current,
                  ].slice(0, 24),
                )
              }
            />
          ) : selected ? (
            <Text style={styles.muted}>In course order · {total} cards</Text>
          ) : null
        }
        ListFooterComponent={
          atEnd ? (
            <View style={styles.card}>
              <Text style={styles.title}>You’ve reached the end.</Text>
              <Text style={styles.body}>
                Open a lesson to practice and record your understanding.
              </Text>
              <Button
                title="Keep scrolling in review mode"
                onPress={() => {
                  setReview(true);
                  setEntries((current) => [
                    ...current,
                    ...streamPage(
                      courses,
                      (current.at(-1)?.index ?? -1) + 1,
                      6,
                      selected,
                      true,
                    ),
                  ]);
                }}
              />
              <Button
                title="Discover another topic"
                onPress={() => onCourse()}
              />
            </View>
          ) : (
            <Button title="Load more ideas" onPress={more} />
          )
        }
      />
      {game && (
        <NativeChallenge
          lesson={game}
          onClose={() => setGame(null)}
          onLesson={() => onLesson(game)}
        />
      )}
    </>
  );
}
function NativeCard({
  entry,
  onGame,
  onCourse,
  onLesson,
  personalization,
}: {
  entry: StreamEntry;
  personalization?: Personalization;
  onGame: () => void;
  onCourse: () => void;
  onLesson: () => void;
}) {
  const { styles } = useTheme();
  const { lesson, format } = entry;
  const { width, fontScale } = useWindowDimensions();
  const stackIntro = width < 360 || fontScale >= 1.3;
  const challengeLab = labForLesson(lesson.id, lesson.games[0]?.kind);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [workedStep, setWorkedStep] = useState(0);
  const steps = lesson.explainer?.steps;
  return (
    <View style={styles.card} testID={`stream-card-${entry.index}`}>
      <View style={[styles.cardIntro, (stackIntro) && styles.cardIntroStack]}>
        <FeedArtwork lesson={lesson} />
        <View style={[styles.cardIntroCopy, stackIntro && { flex: 0, width: "100%" }]}>
          <Text style={styles.title} accessibilityRole="header">{lesson.title}</Text>
          <Text style={styles.muted}>{lesson.subject} · {streamFormats[format]}{entry.round > 1 ? ` · Review round ${entry.round}` : ""}</Text>
          {personalization && <Text style={styles.reason}>{(entry as RecommendedEntry).reason}</Text>}
        </View>
      </View>
      {lesson.explainer && format !== "challenge" && (
        <View style={styles.footer}>
          <Text style={styles.subtitle} accessibilityRole="header">
            {lesson.explainer.question}
          </Text>
        </View>
      )}
      {format === "read" ? (
        <>
          <Text style={styles.body}>
            {lesson.explainer?.explanation ?? lesson.idea}
          </Text>
          {steps && (
            <View style={styles.footer}>
              <Text style={styles.meta}>
                Worked example · {workedStep + 1} / {steps.length}
              </Text>
              <View accessibilityLiveRegion="polite">
                <Text style={styles.subtitle}>{steps[workedStep].title}</Text>
                <Text style={styles.body}>{steps[workedStep].body}</Text>
              </View>
              <View style={styles.row}>
                <Button
                  title="Previous step"
                  disabled={workedStep === 0}
                  onPress={() => setWorkedStep(workedStep - 1)}
                />
                <Button
                  title="Next step"
                  disabled={workedStep === steps.length - 1}
                  onPress={() => setWorkedStep(workedStep + 1)}
                />
              </View>
            </View>
          )}
          {!lesson.explainer && (
            <>
              <Text style={styles.body}>{lesson.example}</Text>
              <Text style={styles.takeaway}>{lesson.takeaway}</Text>
            </>
          )}
        </>
      ) : format === "slides" ? (
        <NativeSlides lesson={lesson} />
      ) : format === "story" && lesson.story ? (
        <NativeStory story={lesson.story} answer={lesson.explainer?.answer} />
      ) : (
        <>
          <Text style={styles.body}>{challengeLab ? labDetails[challengeLab].instruction : lesson.games[0]?.prompt}</Text>
          <Button title="Play the challenge" onPress={onGame} primary />
          <Text style={styles.muted}>
            A practice round. No score for just scrolling.
          </Text>
        </>
      )}
      {lesson.context && format !== "challenge" && format !== "slides" && (
        <View style={styles.footer}>
          <Button
            title={
              contextOpen
                ? "Hide the extra explanation"
                : "Read the rest of the explanation"
            }
            expanded={contextOpen}
            onPress={() => setContextOpen(!contextOpen)}
          />
          {contextOpen &&
            lesson.context.map((page, i) => (
              <Text key={i} style={styles.body}>
                {page.body}
              </Text>
            ))}
        </View>
      )}
      {lesson.explainer && format === "read" && (
        <View style={styles.footer}>
          <Button
            title={answerOpen ? "Hide answer" : "Reveal answer"}
            expanded={answerOpen}
            onPress={() => setAnswerOpen(!answerOpen)}
          />
          {answerOpen && (
            <View accessibilityLiveRegion="polite">
              <Text style={styles.takeaway}>{lesson.explainer.answer}</Text>
            </View>
          )}
        </View>
      )}
      <View style={styles.footer}>
        <Button title="Study this idea" primary onPress={onLesson} />
        <Button title="Follow this course" onPress={onCourse} />
      </View>
      {personalization && (
        <View style={styles.footer}>
          <Text style={styles.meta}>Shape your feed</Text>
          <View style={styles.row}>
            {([1, -1] as const).map((value) => (
              <Button
                key={value}
                title={
                  value === 1
                    ? "More from this course"
                    : "Less from this course"
                }
                checked={
                  personalization.profile.feedback[entry.course.id] === value
                }
                primary={
                  personalization.profile.feedback[entry.course.id] === value
                }
                onPress={() =>
                  personalization.save(
                    feedFeedback(
                      personalization.profile,
                      entry.course.id,
                      value,
                    ),
                  )
                }
              />
            ))}
          </View>
          {personalization.profile.feedback[entry.course.id] ? (
            <Text accessibilityLiveRegion="polite" style={styles.muted}>
              {personalization.profile.feedback[entry.course.id] === 1
                ? "More"
                : "Fewer"}{" "}
              from {entry.course.title} in upcoming batches. Tap again to undo.
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}
function NativeInterests({
  courses,
  profile,
  onSave,
  onClose,
}: {
  courses: StreamCourse[];
  profile: FeedProfile;
  onSave: (interests: string[]) => void;
  onClose: () => void;
}) {
  const { styles } = useTheme();
  const [selected, setSelected] = useState(profile.interests);
  const [deeper, setDeeper] = useState(profile.interests.some(id => id.startsWith("course:")));
  const options = feedInterests(courses);
  return (
    <Modal visible animationType="none" onRequestClose={onClose}>
      <ScrollView
        style={styles.root}
        contentContainerStyle={[
          styles.list,
          { paddingTop: 60, paddingBottom: 48 },
        ]}
      >
        <Text accessibilityRole="header" style={styles.heading}>
          What would you like to explore?
        </Text>
        <Text style={styles.body}>
          Pick a few interests. We’ll mix in fresh perspectives, stories and
          challenges.
        </Text>
        {["Subjects", "Go deeper"].map((group) => (
          <View key={group}>
            {group === "Go deeper" ? <Button title="Go deeper" expanded={deeper} onPress={() => setDeeper(value => !value)} /> : <Text style={styles.subtitle}>{group}</Text>}
            {(group !== "Go deeper" || deeper) && <View style={styles.row}>
              {options
                .filter((o) => o.group === group)
                .map((option) => (
                  <Button
                    key={option.id}
                    title={option.label}
                    checked={selected.includes(option.id)}
                    primary={selected.includes(option.id)}
                    onPress={() =>
                      setSelected((current) =>
                        current.includes(option.id)
                          ? current.filter((id) => id !== option.id)
                          : [...current, option.id],
                      )
                    }
                  />
                ))}
            </View>}
          </View>
        ))}
        <Text style={styles.muted}>
          Interests, feedback and recently viewed cards stay on this device.
          Scrolling doesn’t change mastery.
        </Text>
        <Button
          primary
          title={selected.length ? "Build my feed" : "Surprise me"}
          onPress={() => onSave(selected)}
        />
        <Button
          title={profile.configured ? "Cancel" : "Explore first"}
          onPress={onClose}
        />
      </ScrollView>
    </Modal>
  );
}
function NativeSlides({ lesson }: { lesson: StreamLesson }) {
  const { styles } = useTheme();
  const [width, setWidth] = useState(280);
  const [page, setPage] = useState(0);
  const scroll = useRef<ScrollView>(null);
  function go(index: number) {
    scroll.current?.scrollTo({ x: width * index, animated: false });
    setPage(index);
  }
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator
        onMomentumScrollEnd={(e) =>
          setPage(
            Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width)),
          )
        }
      >
        {lesson.slides.map((s, i) => (
          <View key={i} style={[styles.slide, { width }]}>
            <Text style={styles.subtitle}>{s.title}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.between}>
        <Button
          title="Previous slide"
          disabled={page === 0}
          onPress={() => go(page - 1)}
        />
        <Text style={styles.muted}>
          {page + 1}/{lesson.slides.length}
        </Text>
        <Button
          title="Next slide"
          disabled={page >= lesson.slides.length - 1}
          onPress={() => go(page + 1)}
        />
      </View>
    </View>
  );
}
export function NativeStory({
  story,
  answer,
}: {
  story: Storyboard;
  answer?: string;
}) {
  return (
    <NativeStoryCarousel
      key={`${story.id}:${story.revision}`}
      story={story}
      answer={answer}
    />
  );
}
function NativeStoryCarousel({
  story,
  answer,
}: {
  story: Storyboard;
  answer?: string;
}) {
  const { styles } = useTheme();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const [width, setWidth] = useState(280);
  const scroll = useRef<ScrollView>(null);
  const cursor = useRef(page);
  cursor.current = page;
  const { pages, complete } = useMemo(
    () => storyCarouselPages(story, answers, answer),
    [story, answers, answer],
  );
  useEffect(() => {
    scroll.current?.scrollTo({ x: width * cursor.current, animated: false });
  }, [width]);
  function go(index: number) {
    const next = Math.max(0, Math.min(pages.length - 1, index));
    setPage(next);
    scroll.current?.scrollTo({ x: width * next, animated: false });
  }
  return (
    <View
      style={styles.story}
      onLayout={(event) => {
        if (event.nativeEvent.layout.width > 0)
          setWidth(event.nativeEvent.layout.width);
      }}
    >
      <Text style={styles.muted}>Swipe or use the arrows. Take your time.</Text>
      <ScrollView
        ref={scroll}
        testID="story-carousel-track"
        horizontal
        pagingEnabled
        directionalLockEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator
        scrollEventThrottle={16}
        onScroll={(event) =>
          setPage(
            Math.max(
              0,
              Math.min(
                pages.length - 1,
                Math.round(event.nativeEvent.contentOffset.x / width),
              ),
            ),
          )
        }
        onScrollEndDrag={(event) =>
          setPage(
            Math.max(
              0,
              Math.min(
                pages.length - 1,
                Math.round(event.nativeEvent.contentOffset.x / width),
              ),
            ),
          )
        }
        onMomentumScrollEnd={(event) =>
          setPage(
            Math.max(
              0,
              Math.min(
                pages.length - 1,
                Math.round(event.nativeEvent.contentOffset.x / width),
              ),
            ),
          )
        }
      >
        {pages.map((item, index) => (
          <View
            key={`${item.kind}:${item.id}`}
            testID={`story-page-${item.kind}-${item.id}`}
            style={{ width, gap: 16, paddingHorizontal: 2 }}
            accessibilityElementsHidden={index !== page}
            importantForAccessibility={
              index === page ? "auto" : "no-hide-descendants"
            }
          >
            <Text style={styles.subtitle} accessibilityRole="header">
              {item.title}
            </Text>
            {item.kind === "checkpoint" ? (
              <>
                <Text style={styles.body}>{item.prompt}</Text>
                {item.options.map((option) => (
                  <Button
                    key={option.id}
                    title={option.label}
                    checked={item.selected?.id === option.id}
                    disabled={!!item.selected}
                    onPress={() =>
                      setAnswers((current) =>
                        current[item.id]
                          ? current
                          : { ...current, [item.id]: option.id },
                      )
                    }
                  />
                ))}
                {item.selected ? (
                  <View accessibilityLiveRegion="polite" style={styles.story}>
                    <Text style={styles.subtitle}>
                      {item.selected.correct
                        ? "That follows the idea."
                        : "Here’s the connection."}
                    </Text>
                    <Text style={styles.takeaway}>
                      {item.selected.feedback}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.muted}>
                    Make a prediction to explore what happens next.
                  </Text>
                )}
              </>
            ) : (
              <>
                {item.kind === "explain" && (
                  <View style={styles.stage}>
                    {item.visual.items.map((text, i) => (
                      <Text
                        key={i}
                        style={[
                          styles.stageText,
                          i === item.visual.emphasis && styles.emphasis,
                        ]}
                      >
                        {item.visual.kind === "steps" ? `${i + 1}. ` : ""}
                        {text}
                      </Text>
                    ))}
                  </View>
                )}
                <Text style={styles.body}>{item.caption}</Text>
              </>
            )}
          </View>
        ))}
      </ScrollView>
      <Text style={styles.muted} accessibilityLiveRegion="polite">
        {page + 1} / {pages.length}
        {!complete ? " · more after your prediction" : ""}
      </Text>
      <View style={styles.between}>
        <Button
          title="Previous"
          disabled={page === 0}
          onPress={() => go(page - 1)}
        />
        {page === pages.length - 1 && complete ? (
          <Button
            title="Start again"
            onPress={() => {
              setAnswers({});
              go(0);
            }}
          />
        ) : (
          <Button
            title="Next"
            primary
            disabled={page === pages.length - 1}
            onPress={() => go(page + 1)}
          />
        )}
      </View>
    </View>
  );
}
function NativeChallenge({
  lesson,
  onClose,
  onLesson,
}: {
  lesson: StreamLesson;
  onClose: () => void;
  onLesson: () => void;
}) {
  const { styles } = useTheme();
  const [step, setStep] = useState(0);
  return (
    <Modal animationType="none" onRequestClose={onClose}>
      <ScrollView contentContainerStyle={styles.modal}>
        <Button title="Close practice" onPress={onClose} />
        <Text style={styles.title}>{lesson.title}</Text>
        {step < lesson.games.length ? (
          <NativeGame
            key={step}
            game={lesson.games[step]}
            lessonId={lesson.lessonId}
            onNext={() => setStep((s) => s + 1)}
          />
        ) : (
          <>
            <Text style={styles.body}>
              Idea put to work. Open the full lesson to record your
              understanding.
            </Text>
            <Button title="Back to the stream" primary onPress={onClose} />
            <Button title="Open the full lesson" onPress={onLesson} />
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
function makeStyles(c: { paper: string; surface: string; ink: string; muted: string; line: string; boundary: string; action: string; soft: string; onAction: string }, displayFont?: string, fontScale = 1) {
  return StyleSheet.create({
    cardIntro: { flexDirection: "row", gap: 16, alignItems: "center" },
    cardIntroStack: { flexDirection: "column", alignItems: "flex-start" },
    cardIntroCopy: { flex: 1, gap: 8, minWidth: 0 },
    art: { width: 96, height: 96, maxHeight: 96, aspectRatio: 1, borderRadius: 12, backgroundColor: c.soft },
    reason: { fontSize: 13, lineHeight: 20, color: c.action },
    root: { flex: 1, backgroundColor: c.paper },
    header: { paddingHorizontal: 20, paddingVertical: 12, gap: 12, maxWidth: 880, alignSelf: "center", width: "100%" },
    heading: { fontFamily: displayFont, fontSize: fontScale >= 1.3 ? 24 : 34, lineHeight: fontScale >= 1.3 ? 32 : 42, fontWeight: "700", color: c.ink },
    row: {
      flexDirection: "row",
      gap: 8,
      flexWrap: "wrap",
      alignItems: "center",
    },
    between: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
      flexWrap: "wrap",
      alignItems: "center",
    },
    list: { paddingHorizontal: 20, paddingBottom: 40, gap: 18, maxWidth: 880, width: "100%", alignSelf: "center" },
    card: {
      backgroundColor: c.surface,
      borderColor: c.line,
      borderWidth: 1,
      borderRadius: 18,
      padding: 20,
      gap: 16,
      marginBottom: 18,
    },
    title: { fontFamily: displayFont, fontSize: fontScale >= 1.3 ? 22 : 27, lineHeight: fontScale >= 1.3 ? 30 : 33, fontWeight: "700", color: c.ink },
    subtitle: { fontFamily: displayFont, fontSize: 22, lineHeight: 29, fontWeight: "600", color: c.ink },
    body: { fontSize: 17, lineHeight: 28, color: c.ink },
    muted: { fontSize: 14, lineHeight: 20, color: c.muted },
    meta: { fontSize: 14, lineHeight: 20, color: c.action, fontWeight: "700" },
    button: {
      minHeight: 52,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.boundary,
      backgroundColor: c.surface,
      paddingHorizontal: 15,
      paddingVertical: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      color: c.ink,
      fontSize: 16,
      lineHeight: 23,
      fontWeight: "600",
      textAlign: "center",
    },
    quietButton: { alignSelf: "flex-start", borderWidth: 0, backgroundColor: "transparent", paddingHorizontal: 0, paddingVertical: 8, minHeight: 44 },
    quietButtonText: { color: c.action, textDecorationLine: "underline" },
    selectedButton: { backgroundColor: c.soft, borderColor: c.action },
    selectedButtonText: { color: c.action },
    primary: { ...redKey, },
    primaryText: { color: redKeyInk },
    takeaway: {
      fontSize: 18,
      lineHeight: 28,
      color: c.ink,
      backgroundColor: c.soft,
      borderRadius: 12,
      padding: 16,
    },
    footer: { borderTopWidth: 1, borderColor: c.line, paddingTop: 16, gap: 10 },
    slide: { backgroundColor: c.soft, padding: 20, gap: 18, borderRadius: 16 },
    story: { gap: 16 },
    stage: {
      backgroundColor: "#173f3a",
      padding: 22,
      borderRadius: 18,
      gap: 12,
    },
    stageText: { color: "#fff8e9", fontSize: 18, lineHeight: 27, padding: 8 },
    emphasis: {
      backgroundColor: "#e5f2cb",
      color: "#173f3a",
      borderRadius: 8,
      fontWeight: "700",
    },
    modal: {
      paddingHorizontal: 20,
      paddingTop: 64,
      paddingBottom: 48,
      gap: 20,
      backgroundColor: c.paper,
      minHeight: "100%",
    },
  });
}
