import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { animate, type JSAnimation } from "animejs";
import { ArrowDown, ArrowUp, GripVertical, X } from "../../design/icons/glyphs";
import { shuffled, type MatchGame } from "@brainbuilder/learning-model";
import { useReducedMotion } from "./motion";
import "./games.css";

function useTileMotion(
  root: RefObject<HTMLDivElement | null>,
  signature: string,
) {
  const previous = useRef(new Map<string, DOMRect>());
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const animations: JSAnimation[] = [];
    const next = new Map<string, DOMRect>();
    root.current
      ?.querySelectorAll<HTMLElement>("[data-motion-id]")
      .forEach((element) => {
        const key = element.dataset.motionId!;
        const rect = element.getBoundingClientRect();
        const before = previous.current.get(key);
        next.set(key, rect);
        if (!reduced && before && (before.x !== rect.x || before.y !== rect.y))
          animations.push(
            animate(element, {
              translateX: [before.x - rect.x, 0],
              translateY: [before.y - rect.y, 0],
              duration: 260,
              ease: "out(3)",
            }),
          );
      });
    previous.current = next;
    return () => {
      animations.forEach((a) => a.revert());
    };
  }, [root, signature, reduced]);
}
export function placeSequenceItem(
  order: string[],
  item: string,
  position: number,
) {
  const next = order.filter((value) => value !== item);
  next.splice(Math.max(0, Math.min(position, next.length)), 0, item);
  return next;
}
export function connectMeaning(
  pairs: Record<string, string>,
  term: string,
  meaning: string,
) {
  return Object.fromEntries([
    ...Object.entries(pairs).filter(
      ([key, value]) => key !== term && value !== meaning,
    ),
    [term, meaning],
  ]);
}
type Drag = {
  item: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
  pointerId: number;
  moved: boolean;
};
export function SequenceBoard({
  items,
  order,
  onChange,
  disabled,
}: {
  items: string[];
  order: string[];
  onChange: (order: string[]) => void;
  disabled: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const focus = useRef<string | null>(null);
  const advance = useRef(false);
  useTileMotion(root, JSON.stringify(order));
  useLayoutEffect(() => {
    if (!focus.current) return;
    const button = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>(
        "[data-item-button]",
      ) ?? []),
    ].find((b) => b.dataset.itemButton === focus.current && !b.disabled);
    const next = advance.current
      ? root.current?.querySelector<HTMLButtonElement>(".micro-order-bank [data-item-button]:enabled") ??
        root.current?.closest(".micro-game")?.querySelector<HTMLButtonElement>("[data-check-answer]:enabled")
      : null;
    (next ?? button)?.focus();
    advance.current = false;
    focus.current = null;
  }, [order]);
  const cancel = () => {
    drag.current = null;
    setGhost(null);
  };
  useEffect(() => {
    if (disabled) cancel();
  }, [disabled]);
  function change(next: string[], item?: string) {
    if (disabled) return;
    advance.current = next.length > order.length;
    focus.current = item ?? null;
    onChange(next);
  }
  function start(e: ReactPointerEvent<HTMLButtonElement>, item: string) {
    if (disabled || e.button !== 0) return;
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      item,
      x: e.clientX,
      y: e.clientY,
      originX: e.clientX,
      originY: e.clientY,
      pointerId: e.pointerId,
      moved: false,
    };
  }
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved ||= Math.hypot(d.x - d.originX, d.y - d.originY) > 6;
    if (d.moved) setGhost({ ...d });
  }
  function drop(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    cancel();
    if (!d || !d.moved || disabled || d.pointerId !== e.pointerId) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const slot = target?.closest<HTMLElement>("[data-sequence-index]");
    if (slot && root.current?.contains(slot))
      change(
        placeSequenceItem(order, d.item, Number(slot.dataset.sequenceIndex)),
        d.item,
      );
    else if (
      target?.closest("[data-sequence-bank]") &&
      root.current?.contains(target)
    )
      change(
        order.filter((item) => item !== d.item),
        d.item,
      );
  }
  const grip = (item: string) => (
    <button
      type="button"
      className="game-drag-handle"
      aria-hidden="true"
      aria-label={`Drag ${item}`}
      aria-describedby="sequence-help"
      tabIndex={-1}
      disabled={disabled}
      onPointerDown={(e) => start(e, item)}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
    >
      <GripVertical size={18} aria-hidden="true" />
    </button>
  );
  return (
    <div
      className="sequence-board"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
      }}
    >
      <p className="micro-instruction" id="sequence-help">
        Drag a tile by its grip, or tap tiles to place them. Use the arrows to
        move a placed tile. Escape cancels a drag.
      </p>
      <div className="micro-order-slots" aria-label="Your sequence">
        {Array.from({ length: items.length }, (_, i) => {
          const item = order[i];
          return (
            <div
              className={`sequence-slot ${item ? "has-tile" : ""}`}
              data-sequence-index={i}
              key={i}
            >
              <span className="sequence-position">{i + 1}</span>
              {item ? (
                <div className="sequence-tile" data-motion-id={item}>
                  {grip(item)}
                  <button
                    type="button"
                    data-item-button={item}
                    disabled={disabled}
                    aria-label={`Remove step ${i + 1}: ${item}`}
                    onClick={() =>
                      change(
                        order.filter((_, index) => index !== i),
                        item,
                      )
                    }
                  >
                    {item}
                    <X size={15} aria-hidden="true" />
                  </button>
                  <div className="sequence-move">
                    <button
                      type="button"
                      disabled={disabled || i === 0}
                      aria-label={`Move ${item} earlier`}
                      onClick={() =>
                        change(placeSequenceItem(order, item, i - 1), item)
                      }
                    >
                      <ArrowUp size={17} />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || i === order.length - 1}
                      aria-label={`Move ${item} later`}
                      onClick={() =>
                        change(placeSequenceItem(order, item, i + 1), item)
                      }
                    >
                      <ArrowDown size={17} />
                    </button>
                  </div>
                </div>
              ) : (
                <span className="sequence-empty">Drop a step here</span>
              )}
            </div>
          );
        })}
      </div>
      <div
        className="micro-order-bank sequence-bank"
        data-sequence-bank
        aria-label="Available steps"
      >
        {items
          .filter((item) => !order.includes(item))
          .map((item) => (
            <div key={item} className="sequence-tile" data-motion-id={item}>
              {grip(item)}
              <button
                type="button"
                data-item-button={item}
                disabled={disabled}
                onClick={() => change([...order, item], item)}
              >
                {item}
              </button>
            </div>
          ))}
      </div>
      <p className="micro-move-status" role="status">
        {order.length} of {items.length} steps placed.
      </p>
      {ghost && (
        <div
          className="game-drag-ghost"
          aria-hidden="true"
          style={{ left: ghost.x + 12, top: ghost.y + 12 }}
        >
          {ghost.item}
        </div>
      )}
    </div>
  );
}
type Wire = { id: string; path: string };
export function ConnectionBoard({
  game,
  pairs,
  onChange,
  disabled,
}: {
  game: MatchGame;
  pairs: Record<string, string>;
  onChange: (pairs: Record<string, string>) => void;
  disabled: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [meanings] = useState(() => shuffled(game.pairs.map((p) => p.meaning)));
  const [selected, setSelected] = useState<string | null>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const drag = useRef<Drag | null>(null);
  const reduced = useReducedMotion();
  const pendingFocus = useRef(false);
  useLayoutEffect(() => {
    if (selected)
      root.current?.querySelector<HTMLButtonElement>("[data-meaning]")?.focus();
  }, [selected]);
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    const next =
      root.current?.querySelector<HTMLButtonElement>(
        '[data-concept][data-matched="false"]',
      ) ??
      root.current
        ?.closest(".micro-game")
        ?.querySelector<HTMLButtonElement>("[data-check-answer]");
    next?.focus();
  }, [pairs]);
  useLayoutEffect(() => {
    function measure() {
      const board = root.current;
      if (!board) return;
      const rect = board.getBoundingClientRect();
      const result: Wire[] = [];
      Object.entries(pairs).forEach(([term, meaning]) => {
        const left = board.querySelector<HTMLElement>(
          `[data-term-index="${game.pairs.findIndex((p) => p.term === term)}"]`,
        );
        const right = board.querySelector<HTMLElement>(
          `[data-meaning-index="${meanings.indexOf(meaning)}"]`,
        );
        if (!left || !right) return;
        const a = left.getBoundingClientRect();
        const b = right.getBoundingClientRect();
        const x1 = a.right - rect.left;
        const y1 = a.top + a.height / 2 - rect.top;
        const x2 = b.left - rect.left;
        const y2 = b.top + b.height / 2 - rect.top;
        const middle = (x1 + x2) / 2;
        result.push({
          id: term,
          path: `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`,
        });
      });
      setWires(result);
    }
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    if (root.current) observer?.observe(root.current);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [game, pairs, meanings]);
  useEffect(() => {
    if (reduced || !root.current || wires.length === 0) return;
    const a = animate(root.current.querySelectorAll(".connection-wire"), {
      strokeDashoffset: [28, 0],
      duration: 350,
      ease: "out(3)",
    });
    return () => {
      a.revert();
    };
  }, [wires, reduced]);
  function connect(term: string, meaning: string) {
    if (disabled) return;
    pendingFocus.current = true;
    onChange(connectMeaning(pairs, term, meaning));
    setSelected(null);
  }
  const cancel = () => {
    drag.current = null;
    setGhost(null);
  };
  useEffect(() => {
    if (disabled) {
      cancel();
      setSelected(null);
    }
  }, [disabled]);
  function start(e: ReactPointerEvent<HTMLButtonElement>, term: string) {
    if (disabled || e.button !== 0) return;
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      item: term,
      originX: e.clientX,
      originY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      moved: false,
    };
  }
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved ||= Math.hypot(d.x - d.originX, d.y - d.originY) > 6;
    if (d.moved) setGhost({ ...d });
  }
  function drop(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    cancel();
    if (!d || !d.moved || disabled || d.pointerId !== e.pointerId) return;
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-meaning-index]");
    if (target && root.current?.contains(target))
      connect(d.item, meanings[Number(target.dataset.meaningIndex)]);
  }
  const rect = root.current?.getBoundingClientRect();
  return (
    <div
      className="connection-workbench"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          cancel();
          if (selected) {
            root.current
              ?.querySelectorAll<HTMLButtonElement>("[data-concept]")
              .item(game.pairs.findIndex((pair) => pair.term === selected))
              ?.focus();
            setSelected(null);
          }
        }
      }}
    >
      <p className="micro-instruction" id="connection-help">
        Select a concept, then a meaning.
        <span className="connection-drag-help"> You can also drag the connector to a meaning.</span>{" "}
        Reconnect any pair to change it.
      </p>
      <p role="status" className="micro-move-status">
        {selected
          ? `Choose a meaning for “${selected}”.`
          : `${Object.keys(pairs).length} of ${game.pairs.length} pairs connected.`}
      </p>
      <div className="connection-board" ref={root}>
        <svg className="connection-wires" aria-hidden="true">
          {wires.map((wire) => (
            <path key={wire.id} className="connection-wire" d={wire.path} />
          ))}
          {ghost && rect && (
            <path
              className="connection-wire is-dragging"
              d={`M ${ghost.originX - rect.left} ${ghost.originY - rect.top} L ${ghost.x - rect.left} ${ghost.y - rect.top}`}
            />
          )}
        </svg>
        <div>
          {game.pairs.map((pair, i) => (
            <div
              className="connection-endpoint"
              data-term-index={i}
              data-paired={Object.hasOwn(pairs, pair.term)}
              key={pair.term}
            >
              <button
                type="button"
                data-concept
                data-matched={Object.hasOwn(pairs, pair.term)}
                aria-pressed={selected === pair.term}
                aria-label={`${pair.term}${Object.hasOwn(pairs, pair.term) ? `, paired with ${pairs[pair.term]}` : ""}`}
                disabled={disabled}
                onClick={() => {
                  setSelected(pair.term);
                }}
              >
                <span>{i + 1}</span>
                {pair.term}
              </button>
              <button
                type="button"
                className="connection-port game-drag-handle"
                aria-hidden="true"
                tabIndex={-1}
                aria-label={`Connect ${pair.term}`}
                aria-describedby="connection-help"
                disabled={disabled}
                onPointerDown={(e) => start(e, pair.term)}
                onPointerMove={move}
                onPointerUp={drop}
                onPointerCancel={cancel}
                onLostPointerCapture={cancel}
              >
                <span />
              </button>
            </div>
          ))}
        </div>
        <div>
          {meanings.map((meaning, i) => {
            const matched = Object.entries(pairs).find(
              ([, value]) => value === meaning,
            )?.[0];
            return (
              <button
                type="button"
                className="connection-meaning"
                data-meaning
                data-meaning-index={i}
                data-paired={!!matched}
                key={meaning}
                aria-label={`${meaning}${matched ? `, paired with ${matched}` : ""}`}
                disabled={disabled || (!selected && !ghost)}
                onClick={() => {
                  if (selected) connect(selected, meaning);
                }}
              >
                {matched && (
                  <span className="connection-number">
                    {game.pairs.findIndex((p) => p.term === matched) + 1}
                  </span>
                )}
                {meaning}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
