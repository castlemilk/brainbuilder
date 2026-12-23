import { useEffect, useRef, useState, type RefObject } from "react";
import { DirectionalLight, type Intersection, type Object3D } from "three";
import { useReducedMotion } from "../../bench/PartBench";
import { tapped } from "../../bench/machines/kit";
import type { Toolbox } from "../../bench/materials";
import type { Stage } from "../../bench/stage";

export type World = { stage: Stage; tools: Toolbox; narrow: boolean };
type Props<T> = {
  /** Fills the bench. Called once. */
  make: (world: World) => T;
  onReady: (made: T) => void;
  onTap?: (action: unknown, hit: Intersection<Object3D>) => void;
  /** What covers the top and the bottom of the picture, so the play stays clear of it. */
  top?: RefObject<HTMLElement | null>;
  bottom?: RefObject<HTMLElement | null>;
};
/** A bench to play on. Every move on it is also on a key, so the picture itself is hidden from screen readers. */
export function Bench<T>({ make, onReady, onTap, top, bottom }: Props<T>) {
  const canvas = useRef<HTMLCanvasElement>(null), [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const reducedMotion = useReducedMotion(), latest = useRef({ make, onReady, onTap, reducedMotion });
  latest.current = { make, onReady, onTap, reducedMotion };
  const running = useRef<Stage | null>(null);
  useEffect(() => { if (running.current) running.current.reducedMotion = reducedMotion; }, [reducedMotion]);
  useEffect(() => {
    let dropped = false, sizes: ResizeObserver | undefined, tools: Toolbox | undefined;
    const element = canvas.current!;
    void (async () => {
      try {
        const [{ Stage }, { Toolbox }] = await Promise.all([import("../../bench/stage"), import("../../bench/materials"), document.fonts?.load("700 40px Unbounded").catch(() => undefined)]);
        if (dropped) return;
        const stage = new Stage(element, { reducedMotion: latest.current.reducedMotion, pitchRange: [-0.02, 1.35] });
        stage.scene.traverse((node) => { if (node instanceof DirectionalLight) { Object.assign(node.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 }); node.shadow.camera.updateProjectionMatrix(); } });
        running.current = stage;
        tools = new Toolbox();
        const made = latest.current.make({ stage, tools, narrow: element.clientWidth < 700 });
        stage.onTap = (hits) => { for (const hit of hits) { const action = tapped(hit.object); if (action !== undefined) return latest.current.onTap?.(action, hit); } };
        const fit = () => { const box = element.getBoundingClientRect(), head = top?.current?.getBoundingClientRect(), foot = bottom?.current?.getBoundingClientRect(); const beside = box.width >= 900 && head;
          stage.setInsets(beside ? { left: head.right - box.left } : { top: head ? Math.max(0, head.bottom - box.top) : 0, bottom: foot ? Math.max(0, box.bottom - foot.top) : 0 }); };
        fit();
        sizes = new ResizeObserver(fit);
        for (const one of [element, top?.current, bottom?.current]) if (one) sizes.observe(one);
        (window as unknown as { __bench?: Stage }).__bench = stage;
        setStatus("ready");
        latest.current.onReady(made);
      } catch (error) { console.error(error); if (!dropped) setStatus("unavailable"); }
    })();
    return () => { dropped = true; sizes?.disconnect(); tools?.dispose(); running.current?.dispose(); running.current = null; };
  }, [top, bottom]);
  return <div className="try-stage" data-status={status} aria-hidden={status !== "unavailable" || undefined}><canvas ref={canvas} />{status === "unavailable" && <p>This browser can’t draw the bench. Try it with 3D graphics turned on.</p>}</div>;
}
