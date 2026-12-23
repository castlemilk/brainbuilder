import { BrowseCatalog } from "../browse/BrowseCatalog";
import { useBrowseLocation } from "../browse/location";
import type { LearnerProfile, LearningHome } from "@brainbuilder/learning-model";
import type { Course } from "@brainbuilder/courseware";
import type { Navigate } from "../lib/navigation";

type BrowsePageProps = {
  home: LearningHome;
  course: Course;
  session: LearnerProfile | null;
  navigation?: object;
  onNavigate: Navigate;
};

export function BrowsePage({
  home,
  course,
  session,
  navigation,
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
    />
  );
}
