// @vitest-environment node
import { readFileSync } from "node:fs";
import { Box3, Mesh, Scene, Vector3 } from "three";
import { expect, it, vi } from "vitest";
import manifest from "../../../../../game-art/fort/pack.json";
import { carvedTower, landmarks } from "../fort/art";
import { artPack, disposeObject } from "./art-pack";
import { boardCamera } from "./board-camera";
import { trailCamera } from "./trail-camera";
import { createValley } from "../fort/valley";
import { fortMaps } from "@brainbuilder/learning-model";
import { buildJelly, buildSpire } from "../fort/actors";
import jellies from "../../../../../game-art/jellies/pack.json";
import spires from "../../../../../game-art/spires/pack.json";

const glb = readFileSync(new URL("../../../../../game-art/fort/fort.glb", import.meta.url));
const url = "data:model/gltf-binary;base64," + glb.toString("base64");

it("loads the shipped Blender pack offline and animates independent parts", async () => {
  const create = await artPack(manifest, url)(new AbortController().signal);
  const { objects, animate } = landmarks(create);
  const [keep, portal, mill, boat] = objects;
  const bounds = new Box3().setFromObject(keep);
  expect(bounds.max.y).toBeGreaterThan(4);
  const sails = mill.getObjectByName("sails")!;
  const vortex = portal.getObjectByName("vortex")!;
  const pivot = sails.position.clone();
  animate(0);
  const original = [sails.rotation.z, vortex.rotation.z, boat.position.x];
  animate(2);
  expect(sails.rotation.z).not.toBe(original[0]);
  expect(vortex.rotation.z).not.toBe(original[1]);
  expect(boat.position.x).not.toBe(original[2]);
  expect(sails.position.equals(pivot)).toBe(true);
  const one = carvedTower(create, 0xffaa00, 1);
  const two = carvedTower(create, 0x0099ee, 2);
  const inlay = (object: typeof one) => object.getObjectByName("inlay") as Mesh;
  expect(inlay(one).material).not.toBe(inlay(two).material);
  expect(inlay(one).geometry).not.toBe(inlay(two).geometry);
  const dispose = vi.spyOn(inlay(two).geometry, "dispose");
  disposeObject(one);
  expect(dispose).not.toHaveBeenCalled();
  disposeObject(two);
  expect(dispose).toHaveBeenCalledOnce();
  objects.forEach(disposeObject);
});

it("reports a missing pivot or an oversized pack before attaching anything to the game", async () => {
  const signal = new AbortController().signal;
  const missing = { ...manifest, models: { mill: { ...manifest.models.mill, parts: ["lost"] } } };
  await expect(artPack(missing, url)(signal)).rejects.toThrow("mill/lost");
  await expect(artPack({ ...manifest, maxBytes: 1 }, url)(signal)).rejects.toThrow(/byte budget/);
});

it("keeps the point beneath a pinch fixed and can restore the board after an orbit", () => {
  const view = boardCamera({ width: 20.8, depth: 10, focusHeight: .6, headroom: 1.8,
    layout: () => ({ top: 82, bottom: 143, yaw: -.13, pitch: .79 }) }, () => {});
  view.resize(1280, 720);
  const marker = new Vector3(7, 0, -2);
  const start = marker.clone().project(view.camera);
  view.zoomBy(1.6, (start.x + 1) * 640, (1 - start.y) * 360);
  const after = marker.clone().project(view.camera);
  expect(after.x).toBeCloseTo(start.x, 5);
  expect(after.y).toBeCloseTo(start.y, 5);
  view.orbit(120, 80);
  expect(marker.clone().project(view.camera).x).not.toBeCloseTo(start.x);
  view.aim("home");
  expect(marker.clone().project(view.camera).distanceTo(start)).toBeLessThan(1e-6);
});

it("keeps the trail subject in frame, spots gate occlusion and lifts above intervening towers", () => {
  const trail = trailCamera(0);
  trail.resize(390, 844);
  const subject = new Vector3(0, .86, 0);
  const tower = { x: 0, z: 3, height: 2.2, radius: .72 };
  trail.track(subject, subject.y, [], .05, false);
  const start = trail.camera.position.clone();
  expect(trail.occludes(tower, 1)).toBe(true);
  expect(trail.occludes({ x: 0, z: -1 }, 1)).toBe(false);
  expect(trail.occludes({ x: 2, z: 3 }, 1)).toBe(false);
  expect(trail.occludes({ x: 0, z: 9 }, 1)).toBe(false);
  trail.track(subject, subject.y, [tower], .05, true);
  expect(trail.camera.position.y).toBeGreaterThan(start.y);
  const centre = subject.clone().project(trail.camera);
  expect(centre.x).toBeCloseTo(0);
  expect(Math.abs(centre.y)).toBeLessThan(.2);
  trail.orbit(190, 100);
  trail.zoomBy(1.3);
  trail.track(subject, subject.y, [], .05, false);
  expect(trail.occludes(tower, 1)).toBe(false);
  trail.aim("home");
  trail.track(subject, subject.y, [], .05, false);
  expect(trail.camera.position.distanceTo(start)).toBeLessThan(1e-6);
});

it("animates the shipped character and tower pivots offline and holds still with reduced motion", async () => {
  const signal = new AbortController().signal;
  const data = (file: string) => "data:model/gltf-binary;base64," +
    readFileSync(new URL(file, import.meta.url)).toString("base64");
  const characters = await artPack(jellies, data("../../../../../game-art/jellies/jellies.glb"))(signal);
  const upgrades = await artPack(spires, data("../../../../../game-art/spires/spires.glb"))(signal);
  for (const [value, name] of [[4, "sprout"], [9, "scout"], [35, "wing"], [105, "monarch"]] as const) {
    const actor = buildJelly(value, value === 105, 0, characters);
    const eyes = actor.mesh.getObjectByName(name + "-eyes")!;
    const crest = actor.mesh.getObjectByName(name + "-crest")!;
    actor.animate(0, 0, false, 0);
    const tilt = crest.rotation.z;
    actor.animate(3.45 + .18 - 5 * .173 * 3.2, 0, false, .4);
    expect(eyes.scale.y).toBeLessThan(.1);
    expect(crest.rotation.z).not.toBe(tilt);
    actor.animate(1, 0, true, 1);
    expect(eyes.scale.y).toBe(1);
    expect(crest.rotation.z).toBe(0);
    expect(actor.mesh.scale.x).toBe(actor.mesh.scale.y);
    disposeObject(actor.mesh);
  }
  for (const [n, name] of [[2, "twin"], [3, "lunar"], [5, "solar"], [7, "ember"]] as const) {
    const tower = buildSpire(n, 2, undefined, upgrades);
    expect(tower.getObjectByName(name)?.getObjectByName("crystal")).toBeInstanceOf(Mesh);
    disposeObject(tower);
    const fallback = buildSpire(n, 2);
    expect(fallback.getObjectByName("crystal")).toBeDefined();
    disposeObject(fallback);
  }
});

it("restores the entire forest after a close camera passes through the pines", () => {
  const scene = new Scene();
  const { path, sites } = fortMaps[1];
  const update = createValley(scene, path, sites);
  const forest = scene.getObjectByName("Clifftop forest") as Mesh;
  const pos = forest.geometry.getAttribute("position");
  const original = pos.array.slice();
  update(1, 1, () => true);
  expect(pos.array.some((n, i) => n < original[i])).toBe(true);
  update(2, 0);
  expect(pos.array.every((n, i) => n === original[i])).toBe(true);
  disposeObject(scene);
});
