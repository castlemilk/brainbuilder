import type { ReactNode } from "react";

export const chapters = ["Logo", "Colour", "Type", "Controls", "Machines", "Lessons", "Courses", "Diagrams", "Arriving", "Motion", "Apprentice", "Screens", "Words"] as const;
export function Chapter({ title, intro, children, className = "" }: { title: (typeof chapters)[number]; intro: string; children: ReactNode; className?: string }) {
  return <section id={title.toLowerCase()} className={`bk-chapter ${className}`}><div className="bk-intro"><h2>{title}</h2><p>{intro}</p></div>{children}</section>;
}
