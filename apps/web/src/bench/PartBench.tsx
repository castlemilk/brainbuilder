import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CasingId, PartId } from "@brainbuilder/design-system";
import { parts } from "@brainbuilder/design-system";
import type { Part } from "./parts";
import type { Stage, Insets } from "./stage";
import type { Toolbox } from "./materials";
import { Button } from "../design/components";
import { PartImage } from "../design/workshop/Machines";
import "./bench.css";

type Machine = { stage: Stage; tools: Toolbox; make: (id: PartId) => Part };

export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const read = () => !!window.matchMedia?.(query).matches || document.documentElement.dataset.bbReducedMotion === "true";
  const [reduced, setReduced] = useState(read);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const update = () => setReduced(read());
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** One working part on the bench. Falls back to its picture where 3D isn't available. */
export function PartBench({ part, casing = "chalk", insets, children }: { part: PartId; casing?: CasingId; insets?: (width: number, height: number) => Partial<Insets>; children?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<Machine | null>(null);
  const current = useRef<Part | null>(null);
  const opened = useRef(0);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const reducedMotion = useReducedMotion();
  const latest = useRef({ insets, reducedMotion });
  latest.current = { insets, reducedMotion };

  useEffect(() => {
    let dropped = false;
    const element = canvas.current!;
    let sizes: ResizeObserver | undefined;
    const lost = (event: Event) => { event.preventDefault(); setStatus("unavailable"); };
    element.addEventListener("webglcontextlost", lost);
    void (async () => {
      try {
        const [{ Stage }, { Toolbox }, { makePart }] = await Promise.all([import("./stage"), import("./materials"), import("./parts")]);
        if (dropped) return;
        const stage = new Stage(element, { reducedMotion: latest.current.reducedMotion, yaw: 0.42, pitch: 0.2, distance: 14, pitchRange: [-0.02, 0.9] });
        const tools = new Toolbox();
        machine.current = { stage, tools, make: (id) => makePart(id, tools, stage) };
        const fit = () => stage.setInsets(latest.current.insets?.(element.clientWidth, element.clientHeight) ?? {});
        fit();
        if (typeof ResizeObserver !== "undefined") { sizes = new ResizeObserver(fit); sizes.observe(element); }
        if (import.meta.env.DEV || import.meta.env.MODE === "design") (window as unknown as { __bench?: Stage }).__bench = stage;
        setStatus("ready");
      } catch {
        if (!dropped) setStatus("unavailable");
      }
    })();
    return () => { dropped = true; sizes?.disconnect(); element.removeEventListener("webglcontextlost", lost); machine.current?.stage.dispose(); machine.current = null; current.current = null; };
  }, []);

  useEffect(() => { if (machine.current) machine.current.stage.reducedMotion = reducedMotion; }, [reducedMotion, status]);
  useEffect(() => { machine.current?.tools.setCasing(casing); }, [casing, status]);
  useEffect(() => {
    const bench = machine.current;
    if (status !== "ready" || !bench) return;
    const next = bench.make(part);
    current.current?.group.removeFromParent();
    current.current = next;
    opened.current = 0;
    setOpen(false);
    setBusy(false);
    setSaid("");
    bench.stage.scene.add(next.group);
    bench.stage.target.set(0, next.middle, 0);
    bench.stage.distance = next.size * 2.75;
    void bench.stage.tween(0.55, (t) => { next.group.position.y = (1 - t) * 2.2; next.group.scale.setScalar(0.8 + 0.2 * t); }, (t) => 1 - Math.pow(1 - t, 3));
    return () => { next.group.removeFromParent(); };
  }, [part, status]);

  async function operate() {
    const running = current.current;
    if (!running || busy) return;
    setBusy(true);
    if (open) await toggle(false);
    const sentence = await running.operate();
    if (current.current === running) { setSaid(sentence); setBusy(false); }
  }
  async function toggle(next: boolean) {
    const bench = machine.current;
    const running = current.current;
    if (!bench || !running) return;
    setOpen(next);
    const from = opened.current;
    await bench.stage.tween(0.7, (t) => { opened.current = from + ((next ? 1 : 0) - from) * t; running.open(opened.current); });
  }

  return <div className="bb-part-bench" data-status={status}>
    <canvas ref={canvas} aria-hidden="true" />
    {status === "unavailable" && <div className="bb-part-still"><PartImage part={part} size={420} alt /></div>}
    {children}
    <div className="bb-part-panel">
      <h2>{parts[part].name}</h2>
      <p className="bb-part-says" aria-live="polite">{said || parts[part].does}</p>
      {status !== "unavailable" ? <div className="bb-part-keys"><Button onClick={() => void operate()} disabled={status !== "ready"} loading={busy}>Run it</Button><Button variant="secondary" aria-pressed={open} disabled={status !== "ready" || busy} onClick={() => void toggle(!open)}>{open ? "Close it" : "Open it up"}</Button></div>
        : <p>3D isn’t available in this browser, so this is a picture of it.</p>}
    </div>
  </div>;
}
