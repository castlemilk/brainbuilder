import { LearningArtwork } from "../components/LearningArtwork";
import { CoursePicture } from "../design/course";
import { PartImage } from "../design/workshop/Machines";
import type { Picture } from "./sources";

export function PostPicture({ picture, size }: { picture: Picture; size: number }) {
  if ("part" in picture) return <PartImage part={picture.part} size={size} />;
  if ("topic" in picture) return <LearningArtwork art={picture.topic} variant={size > 160 ? "cover" : "thumbnail"} className="post-topic" />;
  return <CoursePicture picture={picture.course} size={size} />;
}
