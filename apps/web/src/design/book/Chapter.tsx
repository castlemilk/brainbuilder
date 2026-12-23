import type { ReactNode } from "react";

export const slug = (title: string) => title.toLowerCase().replaceAll(" ", "-");
export const chapters = ["Logo", "Colour", "Type", "Controls", "Icons", "Machines", "Lessons", "Courses", "Diagrams", "Arriving", "For you", "Motion", "Apprentice", "Screens", "Words"] as const;
export function Chapter({ title, intro, children, className = "" }: { title: (typeof chapters)[number]; intro: string; children: ReactNode; className?: string }) {
  return <section id={slug(title)} className={`bk-chapter ${className}`}><div className="bk-intro"><h2>{title}</h2><p>{intro}</p></div>{children}</section>;
}
