import type { AnchorHTMLAttributes } from "react";
import { followLink, type Navigate } from "../lib/navigation";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> & {
  to: string;
  onNavigate: Navigate;
};

export function RouteLink({ to, onNavigate, ...props }: Props) {
  return <a {...props} href={to} onClick={(event) => followLink(event, onNavigate)} />;
}
