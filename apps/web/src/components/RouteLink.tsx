import type { AnchorHTMLAttributes } from "react";
import { closeLink, followLink, type Navigate } from "../lib/navigation";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> & {
  to: string;
  onNavigate: Navigate;
  /** The cross that leaves a page with the whole screen. */
  closes?: boolean;
};

export function RouteLink({ to, onNavigate, closes = false, ...props }: Props) {
  return <a {...props} href={to} onClick={(event) => (closes ? closeLink : followLink)(event, onNavigate)} />;
}
