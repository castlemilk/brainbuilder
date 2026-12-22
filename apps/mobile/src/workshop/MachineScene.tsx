"use dom";

import { useEffect, useRef, useState } from "react";
import type { DOMProps } from "expo/dom";
import type { CasingName, MachineId } from "@brainbuilder/learning-model";
import { mountMachine, type MountedMachine } from "../../../web/src/bench/mount";
import letters from "../../../web/src/design/fonts/Unbounded-Variable.woff2";

let printed: Promise<unknown> | undefined;
/** Labels on the machines are painted once, so the face has to be here first. */
const lettersReady = () => (printed ??= new FontFace("Unbounded", `url(${letters})`, { weight: "200 900" }).load().then((face) => document.fonts.add(face)).catch(() => undefined));

/** The web app's machine, drawn inside the phone app. States cross over as text, and each turn is answered once it has been shown. */
export default function MachineScene({ id, state, scene, turn, casing, open, hurry, reduced, onStatus, onTap, onShown }: {
  id: MachineId; state: string; scene: number; turn: number; casing: CasingName; open: number; hurry: boolean; reduced: boolean;
  onStatus: (status: "ready" | "unavailable") => void; onTap: (action: string) => void; onShown: (turn: number) => void; dom?: DOMProps;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bench = useRef<MountedMachine | null>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef({ casing, reduced, onTap, onStatus, onShown });
  latest.current = { casing, reduced, onTap, onStatus, onShown };
  const parsed = useRef<{ text: string; value: unknown } | null>(null);

  useEffect(() => {
    let dropped = false;
    const element = canvas.current!;
    const lost = (event: Event) => { event.preventDefault(); latest.current.onStatus("unavailable"); };
    element.addEventListener("webglcontextlost", lost);
    void lettersReady().then(() => {
      if (dropped) return;
      try {
        bench.current = mountMachine(element, id, { casing: latest.current.casing, reducedMotion: latest.current.reduced, onTap: (action) => latest.current.onTap(JSON.stringify(action)) });
        setReady(true);
        latest.current.onStatus("ready");
      } catch { latest.current.onStatus("unavailable"); }
    });
    return () => { dropped = true; element.removeEventListener("webglcontextlost", lost); bench.current?.dispose(); bench.current = null; setReady(false); };
  }, [id]);
  useEffect(() => { if (bench.current) bench.current.stage.reducedMotion = reduced; }, [reduced, ready]);
  useEffect(() => { bench.current?.casing(casing); }, [casing, ready]);
  useEffect(() => { if (bench.current) bench.current.stage.hurry = hurry; }, [hurry, ready]);
  useEffect(() => { bench.current?.open(open); }, [open, ready]);
  useEffect(() => {
    if (!bench.current) return;
    if (parsed.current?.text !== state) parsed.current = { text: state, value: JSON.parse(state) };
    let current = true;
    void bench.current.show(parsed.current.value, scene).then(() => { if (current) latest.current.onShown(turn); });
    return () => { current = false; };
  }, [state, scene, turn, ready]);

  return <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none", outline: "none" }} />;
}
