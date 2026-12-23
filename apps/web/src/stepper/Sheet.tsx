import { X } from "../design/icons/glyphs";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "../design/components";
import "./stepper.css";

/** A page that slides in beside what you were doing. */
export function Sheet({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null), heading = useId();
  useEffect(() => { const box = dialog.current; if (!box) return; if (open && !box.open) { if (box.showModal) box.showModal(); else box.setAttribute("open", ""); } if (!open && box.open) { if (box.close) box.close(); else box.removeAttribute("open"); } }, [open]);
  return <dialog ref={dialog} className="st-sheet" aria-labelledby={heading} onClose={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>{open && <>
    <header><h2 id={heading}>{title}</h2><Button variant="secondary" onClick={onClose} aria-label="Close"><X size={20} aria-hidden="true" /></Button></header>
    {children}
  </>}</dialog>;
}
