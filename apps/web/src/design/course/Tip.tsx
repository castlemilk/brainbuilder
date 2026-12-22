import type React from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Place = { left: number; top: number; above: boolean; notch: number };
/**
 * A card that opens from something small. A mouse can hover, a keyboard can focus, a finger can tap. Escape or a press
 * anywhere else puts it away. On a phone it rises from the bottom, where a thumb can reach and nothing gets covered.
 */
export function Tip({ children, title, text, more, className = "", style, label, onOpen, inline = false }: { inline?: boolean; children: ReactNode; title: ReactNode; text: ReactNode; more?: ReactNode; className?: string; style?: CSSProperties; label?: string; onOpen?: () => void }) {
  const id = useId();
  const [open, setOpen] = useState<false | "peek" | "held">(false);
  const [place, setPlace] = useState<Place>();
  const root = useRef<HTMLSpanElement>(null), trigger = useRef<HTMLElement>(null), card = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = !!open;
  const told = useRef(onOpen);
  useEffect(() => { told.current = onOpen; });
  const later = (next: typeof open, wait: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen((now) => (now === "held" ? now : next)), wait); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (shown) told.current?.(); }, [shown]);

  useLayoutEffect(() => {
    if (!shown) return;
    const put = () => {
      const at = trigger.current?.getClientRects()[0] ?? trigger.current?.getBoundingClientRect(), size = card.current?.getBoundingClientRect();
      if (!at || !size) return;
      const gap = inline ? 2 : 12;
      const above = at.bottom + size.height + 22 > window.innerHeight && at.top > size.height + 22;
      const middle = at.left + at.width / 2;
      const left = Math.max(12, Math.min(window.innerWidth - size.width - 12, middle - size.width / 2));
      setPlace({ left, top: above ? at.top - size.height - gap : at.bottom + gap, above, notch: middle - left });
    };
    put();
    const away = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); event.preventDefault(); setOpen(false); } };
    window.addEventListener("scroll", put, { passive: true, capture: true });
    window.addEventListener("resize", put);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key, true);
    return () => { window.removeEventListener("scroll", put, { capture: true }); window.removeEventListener("resize", put); document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key, true); };
  }, [shown, inline]);

  const toggle = () => { clearTimeout(timer.current); setOpen((now) => (now === "held" ? false : "held")); };
  const handle = {
    className, style, "aria-label": label, "aria-expanded": shown, "aria-describedby": shown ? id : undefined, onClick: toggle,
    onFocus: (event: React.FocusEvent<HTMLElement>) => { if (event.currentTarget.matches(":focus-visible")) setOpen((now) => now || "peek"); },
    onBlur: () => { clearTimeout(timer.current); setOpen(false); },
  };
  return <span className="ck-tip" ref={root} onPointerEnter={(event) => { if (event.pointerType === "mouse") later("peek", 140); }} onPointerLeave={(event) => { if (event.pointerType === "mouse") later(false, 180); }}>
    {/* A word inside a sentence has to wrap with it, which a real button can't do. */}
    {inline ? <span ref={trigger} {...handle} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); } }}>{children}</span>
      : <button ref={trigger as React.RefObject<HTMLButtonElement>} type="button" {...handle}>{children}</button>}
    {shown && <span ref={card} id={id} role="tooltip" className="ck-card" data-above={place?.above || undefined} style={{ "--left": `${place?.left ?? 0}px`, "--top": `${place?.top ?? 0}px`, "--notch": `${place?.notch ?? 0}px`, visibility: place ? undefined : "hidden" } as CSSProperties}>
      <strong>{title}</strong><span>{text}</span>{more && <small>{more}</small>}
    </span>}
  </span>;
}
