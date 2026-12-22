import { useEffect, useRef, useState, type RefObject } from "react";
import type { CasingName, MachineId } from "@brainbuilder/learning-model";
import { machine } from "@brainbuilder/learning-model";
import type { Insets, Stage } from "../bench/stage";
import type { Toolbox } from "../bench/materials";
import type { MachineView } from "../bench/machines";
import { useReducedMotion } from "../bench/PartBench";
import { PartImage } from "../design/workshop/Machines";

type Scene = { stage: Stage; tools: Toolbox; view: MachineView; tapped: (node: never) => unknown };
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
  const bench = useRef<Scene | null>(null);
  const [status, setStatus] = useState<StageStatus>("loading");
  const reducedMotion = useReducedMotion();
  const shown = useRef<{ state: unknown; scene: unknown } | null>(null);
  const opened = useRef(0);
  const latest = useRef({ onTap, onSettled, reducedMotion, state, casing });
  latest.current = { onTap, onSettled, reducedMotion, state, casing };

  useEffect(() => {
    let dropped = false;
    const element = canvas.current!;
    let sizes: ResizeObserver | undefined;
    const lost = (event: Event) => { event.preventDefault(); setStatus("unavailable"); };
    element.addEventListener("webglcontextlost", lost);
    setStatus("loading");
    shown.current = null;
    void (async () => {
      try {
        const [{ Stage }, { Toolbox }, { buildMachine, tapped }] = await Promise.all([
          import("../bench/stage"), import("../bench/materials"), import("../bench/machines"),
          // Letters are painted once, so the display font has to be here first.
          document.fonts?.load("700 40px Unbounded").catch(() => undefined),
        ]);
        if (dropped) return;
        const stage = new Stage(element, { reducedMotion: latest.current.reducedMotion, pitchRange: [-0.02, 1.2] });
        const tools = new Toolbox(latest.current.casing);
        const view = buildMachine(id, tools, stage);
        stage.scene.add(view.group);
        stage.yaw = view.yaw ?? 0.3;
        stage.pitch = view.pitch ?? 0.2;
        stage.distance = view.size * 2.25;
        stage.target.set(view.centre ?? 0, view.middle, 0);
        stage.setRatio(view.ratio);
        stage.onTap = (hits) => { for (const hit of hits) { const action = tapped(hit.object); if (action !== undefined) return latest.current.onTap?.(action); } };
        bench.current = { stage, tools, view, tapped: tapped as Scene["tapped"] };
        const fit = () => stage.setInsets(clear(element, panel?.current));
        fit();
        if (typeof ResizeObserver !== "undefined") { sizes = new ResizeObserver(fit); sizes.observe(element); if (panel?.current) sizes.observe(panel.current); }
        if (import.meta.env.DEV || import.meta.env.MODE === "design") (window as unknown as { __bench?: Stage }).__bench = stage;
        setStatus("ready");
      } catch {
        if (!dropped) setStatus("unavailable");
      }
    })();
    return () => {
      dropped = true;
      sizes?.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      bench.current?.tools.dispose();
      bench.current?.stage.dispose();
      bench.current = null;
    };
  }, [id, panel]);

  useEffect(() => { if (bench.current) bench.current.stage.reducedMotion = reducedMotion; }, [reducedMotion, status]);
  useEffect(() => { bench.current?.tools.setCasing(casing); }, [casing, status]);
  useEffect(() => { if (bench.current) bench.current.stage.hurry = hurry; }, [hurry, status]);
  useEffect(() => {
    if (status === "loading") return;
    let current = true;
    const settle = () => { if (current) latest.current.onSettled?.(state); };
    const running = bench.current;
    if (status === "unavailable" || !running) { settle(); return; }
    const before = shown.current?.scene === scene ? shown.current.state : undefined;
    shown.current = { state, scene };
    if (before === state) { settle(); return; }
    // A machine that can't draw a step still lets the lesson go on.
    void Promise.resolve(running.view.show(state, before)).catch((error: unknown) => { console.error(error); }).then(settle);
    return () => { current = false; };
  }, [state, scene, status]);
  useEffect(() => {
    const running = bench.current;
    if (status !== "ready" || !running?.view.open) return;
    const from = opened.current;
    if (from === open) return;
    void running.stage.tween(0.8, (k) => { opened.current = from + (open - from) * k; running.view.open!(opened.current); });
    void running.stage.look({ distance: running.view.size * (2.25 + open * 0.75) }, 0.8);
  }, [open, status]);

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
