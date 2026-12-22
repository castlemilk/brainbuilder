/// <reference path="../engine/glb.d.ts" />
import { Mesh, type Object3D } from "three";
import manifest from "../../../../../game-art/fort/pack.json";
import url from "../../../../../game-art/fort/fort.glb";
import { artPack } from "../engine/art-pack";

export const loadIsland = artPack(manifest, url);
export type IslandArt = Awaited<ReturnType<typeof loadIsland>>;

function illuminate(root: Object3D, part: string, color: number, power: number) {
  const mesh = root.getObjectByName(part);
  if (!(mesh instanceof Mesh)) return;
  mesh.material.emissive.setHex(color);
  mesh.material.emissiveIntensity = power;
  return mesh;
}

export function carvedTower(art: IslandArt, color: number, level: number) {
  const base = art("tower");
  const inlay = illuminate(base, "inlay", color, .34);
  if (inlay) inlay.material.color.setHex(color);
  base.scale.y = level === 2 ? 1.45 : 1;
  return base;
}

export function landmarks(art: IslandArt) {
  const keep = art("keep"), portal = art("gate"), mill = art("mill"), boat = art("boat");
  keep.position.set(8, 0, -2);
  keep.rotation.y = -.73;
  portal.position.set(-9, 0, 2);
  portal.rotation.y = .87;
  const vortex = illuminate(portal, "vortex", 0x8514ff, .32);
  mill.position.set(-7.4, 0, -3.61);
  mill.rotation.y = .35;
  const sails = mill.getObjectByName("sails")!;
  boat.scale.setScalar(.86);
  return {
    portal,
    objects: [keep, portal, mill, boat],
    animate(t: number) {
      sails.rotation.z = .5 - t * .54;
      if (vortex) vortex.rotation.z = t * .84;
      boat.position.set(-3.48 + Math.sin(t * .17) * 1.75, -.91 + .052 * Math.sin(t * 1.82), -7.58);
      boat.rotation.set(.06 * Math.cos(t * 1.82), -.46 + .14 * Math.sin(t * .21), .027 * Math.sin(t * 2.3));
    },
  };
}
