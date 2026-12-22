import { useEffect, useRef, useState, type RefObject } from "react";
import type { CasingName, MachineId } from "@brainbuilder/learning-model";
import { machine } from "@brainbuilder/learning-model";
import type { MountedMachine } from "../bench/mount";
import type { Insets } from "../bench/stage";
import { useReducedMotion } from "../bench/PartBench";
import { PartImage } from "../design/workshop/Machines";

export type StageStatus = "loading" | "ready" | "unavailable";
type Props = {
  id: MachineId;
  state: unknown;
  /** Changes when the machine should jump to its state instead of moving there. */
  scene: number | string;
  casing?: CasingName;
  open?: number;
  /** The panel that covers part of the bench, so the machine can stay clear of it. */
  panel?: RefObject<HTMLElement | null>;
  onTap?: (action: unknown) => void;
  onSettled?: (state: unknown) => void;
  hurry?: boolean;
};

/** The machine itself. Everything here can also be read and pressed in the panel, so it's hidden from screen readers. */
export function MachineStage({ id, state, scene, casing = "chalk", open = 0, panel, onTap, onSettled, hurry = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bench = useRef<MountedMachine | null>(null);
  const [status, setStatus] = useState<StageStatus>("loading");
  const reducedMotion = useReducedMotion();
  const latest = useRef({ onTap, onSettled, reducedMotion, casing });
  latest.current = { onTap, onSettled, reducedMotion, casing };

  useEffect(() => {
    let dropped = false;
    const element = canvas.current!;
    let sizes: ResizeObserver | undefined;
    const lost = (event: Event) => { event.preventDefault(); setStatus("unavailable"); };
    element.addEventListener("webglcontextlost", lost);
    setStatus("loading");
    void (async () => {
      try {
        const { mountMachine, lettersReady } = await import("../bench/mount");
        await lettersReady();
        if (dropped) return;
        const mounted = mountMachine(element, id, { casing: latest.current.casing, reducedMotion: latest.current.reducedMotion, onTap: (action) => latest.current.onTap?.(action) });
        bench.current = mounted;
        const fit = () => mounted.clear(clear(element, panel?.current));
        fit();
        if (typeof ResizeObserver !== "undefined") { sizes = new ResizeObserver(fit); sizes.observe(element); if (panel?.current) sizes.observe(panel.current); }
        if (import.meta.env.DEV || import.meta.env.MODE === "design") (window as unknown as { __bench?: MountedMachine["stage"] }).__bench = mounted.stage;
        setStatus("ready");
      } catch {
        if (!dropped) setStatus("unavailable");
      }
    })();
    return () => {
      dropped = true;
      sizes?.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      bench.current?.dispose();
      bench.current = null;
    };
  }, [id, panel]);

  useEffect(() => { if (bench.current) bench.current.stage.reducedMotion = reducedMotion; }, [reducedMotion, status]);
  useEffect(() => { bench.current?.casing(casing); }, [casing, status]);
  useEffect(() => { if (bench.current) bench.current.stage.hurry = hurry; }, [hurry, status]);
  useEffect(() => {
    if (status === "loading") return;
    let current = true;
    const settle = () => { if (current) latest.current.onSettled?.(state); };
    if (status === "unavailable" || !bench.current) settle();
    else void bench.current.show(state, scene).then(settle);
    return () => { current = false; };
  }, [state, scene, status]);
  useEffect(() => { if (status === "ready") bench.current?.open(open); }, [open, status]);

  return <div className="bb-stage" data-status={status} aria-hidden="true">
    <canvas ref={canvas} />
    {status !== "ready" && <div className="bb-stage-still"><PartImage part={machine(id)!.part} size={420} /></div>}
  </div>;
}
function clear(canvas: HTMLElement, panel?: HTMLElement | null): Partial<Insets> {
  if (!panel) return {};
  const [a, b] = [canvas.getBoundingClientRect(), panel.getBoundingClientRect()];
  const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  if (across <= 0 || down <= 0) return {};
  return across < a.width * 0.7 ? { left: b.right - a.left } : { bottom: a.bottom - b.top };
}
