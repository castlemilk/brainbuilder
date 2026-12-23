import type { PictureId } from "@brainbuilder/courseware/kit";
const images = import.meta.glob<string>("../../../../../packages/design-system/assets/course/*.webp", { eager: true, query: "?url", import: "default" });
const imageFor = Object.fromEntries(Object.entries(images).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));
/** Course pictures set the scene. Anything that has to be exact is drawn from the lesson's own numbers instead. */
export const CoursePicture = ({ picture, size = 280, className = "", eager = false }: { picture: PictureId; size?: number; className?: string; eager?: boolean }) =>
  <img className={`ck-picture ${className}`} src={imageFor[picture]} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} decoding="async" />;
