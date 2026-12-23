import { getProblemTechniqueIds } from "@brainbuilder/courseware";
import { codingSolutionVideos } from "@brainbuilder/learning-model";

/** The films that go with a lesson, through the problem each one solves. Most lessons don't have one, and show nothing. */
export const videosForLesson = (lesson: string) => codingSolutionVideos.filter((video) => getProblemTechniqueIds(video.problemId).includes(lesson));
export const videoForProblems = (problems: readonly string[] | undefined) => codingSolutionVideos.find((video) => problems?.includes(video.problemId));
