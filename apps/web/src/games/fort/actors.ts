import { Group, Mesh, type Object3D } from "three";
import { artPack } from "../engine/art-pack";
import jellies from "../../../../../game-art/jellies/pack.json";
import jellyUrl from "../../../../../game-art/jellies/jellies.glb";
import spires from "../../../../../game-art/spires/pack.json";
import spireUrl from "../../../../../game-art/spires/spires.glb";
import { factorColors, makeSlime, makeTower } from "./models";
import type { IslandArt } from "./art";
import type { FortFactor } from "@brainbuilder/learning-model";

export const loadJellies = artPack(jellies, jellyUrl);
export const loadSpires = artPack(spires, spireUrl);
export type JellyArt = Awaited<ReturnType<typeof loadJellies>>;
export type SpireArt = Awaited<ReturnType<typeof loadSpires>>;
const spireNames = { 2: "twin", 3: "lunar", 5: "solar", 7: "ember" } as const;

export function buildSpire(factor: FortFactor, level: number, island?: IslandArt, upgrades?: SpireArt) {
  if (level !== 2 || !upgrades) return makeTower(factor, level, island);
  const name = spireNames[factor];
  const mount = new Group();
  const spire = upgrades(name);
  const crystal = spire.getObjectByName(name + "-crystal")!;
  crystal.name = "crystal";
  if (crystal instanceof Mesh) {
    crystal.material.emissive.setHex(factorColors[factor]);
    crystal.material.emissiveIntensity = .19;
    crystal.material.roughness = .24;
  }
  mount.add(spire);
  return mount;
}

export function buildJelly(value: number, boss: boolean, id: number, pack?: JellyArt) {
  const name = boss ? "monarch" : value % 5 === 0 || value % 7 === 0 ? "wing"
    : value % 3 === 0 ? "scout" : "sprout";
  const mesh = pack ? pack(name) : makeSlime(value, boss);
  const eyes = mesh.getObjectByName(name + "-eyes");
  const crest = mesh.getObjectByName(name + "-crest");
  const scale = boss ? 1.4 : 1;
  const seed = (id + 5) * .173;
  return {
    mesh, value, boss, height: boss ? 2.16 : 1.5,
    animate(t: number, angle: number, reduced: boolean, hit: number) {
      // Smooth takeoff, a ballistic arc, then a short squash on landing.
      const cycle = (t * (id < 0 ? 1.07 : boss ? 1.57 : 2.13) + seed) % 1;
      const flight = Math.min(1, cycle / .81);
      const arc = reduced ? 0 : 4 * flight * (1 - flight);
      const contact = reduced ? 0 : Math.sin(Math.max(0, cycle - .81) * Math.PI / .19);
      const squash = reduced ? 1 : 1 + .065 * arc - .145 * contact - .17 * hit;
      const side = scale / Math.sqrt(squash);
      mesh.scale.set(side, scale * squash, side);
      mesh.position.y = .044 + arc * (id < 0 ? .092 : .185);
      mesh.rotation.set(reduced ? 0 : -.08 * arc, angle + (reduced ? 0 : .125 * Math.sin(t * 2.15 + id)),
        reduced ? 0 : .065 * Math.sin(t * 4.65 + id) - .15 * hit);
      if (eyes) {
        const blink = Math.abs((t + seed * 3.2) % 3.45 - .18);
        eyes.scale.y = reduced ? 1 : Math.min(1, .075 + blink * 12);
      }
      if (crest) {
        crest.rotation.x = reduced ? 0 : .1 * Math.sin(t * 7 + seed) + .11 * contact;
        crest.rotation.z = reduced ? 0 : .135 * Math.sin(t * 4.4 + seed);
      }
    },
  };
}
export type Actor = ReturnType<typeof buildJelly>;
export function jellyInScene(root: Object3D, actors: Map<number, Actor>) {
  for (const [id, actor] of actors) if (actor.mesh === root) return id;
}
