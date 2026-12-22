import type { CasingName, MachineId } from "@brainbuilder/learning-model";
import { Toolbox } from "./materials";
import { buildMachine, tapped } from "./machines";
import { Stage, type Insets } from "./stage";

export type MountedMachine = {
  readonly stage: Stage;
  /** Moves the machine to `state`. A new `scene` jumps there instead. Resolves once everything has stopped. */
  show: (state: unknown, scene: number | string) => Promise<void>;
  /** 0 is shut, 1 is all the way open. */
  open: (amount: number) => void;
  casing: (casing: CasingName) => void;
  clear: (insets: Partial<Insets>) => void;
  dispose: () => void;
};

/** One machine on one canvas. The web page and the phone app both draw through this. */
export function mountMachine(canvas: HTMLCanvasElement, id: MachineId, options: { casing: CasingName; reducedMotion: boolean; onTap?: (action: unknown) => void }): MountedMachine {
  const stage = new Stage(canvas, { reducedMotion: options.reducedMotion, pitchRange: [-0.02, 1.2] });
  const tools = new Toolbox(options.casing);
  const view = buildMachine(id, tools, stage);
  stage.scene.add(view.group);
  stage.yaw = view.yaw ?? 0.3;
  stage.pitch = view.pitch ?? 0.2;
  stage.distance = view.size * 2.25;
  stage.target.set(view.centre ?? 0, view.middle, 0);
  stage.setRatio(view.ratio);
  stage.onTap = (hits) => {
    for (const hit of hits) {
      const action = tapped(hit.object);
      if (action !== undefined) return options.onTap?.(action);
    }
  };
  let shown: { state: unknown; scene: number | string } | null = null;
  let opened = 0;
  return {
    stage,
    async show(state, scene) {
      const before = shown?.scene === scene ? shown.state : undefined;
      shown = { state, scene };
      if (before === state) return;
      // A machine that can't draw a step still lets the lesson go on.
      try { await view.show(state, before); } catch (error) { console.error(error); }
    },
    open(amount) {
      if (!view.open || amount === opened) return;
      const from = opened;
      void stage.tween(0.8, (k) => { opened = from + (amount - from) * k; view.open!(opened); });
      void stage.look({ distance: view.size * (2.25 + amount * 0.75) }, 0.8);
    },
    casing: (casing) => tools.setCasing(casing),
    clear: (insets) => stage.setInsets(insets),
    dispose() { tools.dispose(); stage.dispose(); },
  };
}

/** Letters are painted once, so the display font has to be here before the machine is built. */
export const lettersReady = () => Promise.resolve(document.fonts?.load("700 40px Unbounded")).then(() => {}, () => {});
