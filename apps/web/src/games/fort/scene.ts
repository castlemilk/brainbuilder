import * as T from "three";
import { fortPoint, towerRange, type Battle, type FortMap } from "@brainbuilder/learning-model";
import { factorColors, makeKeep, makePortal } from "./models";
import { buildSpire, buildJelly, jellyInScene, loadJellies, loadSpires, type Actor, type JellyArt, type SpireArt } from "./actors";
import { trailCamera } from "../engine/trail-camera";
import { createHorizon } from "./horizon";
import { boardCamera, type ViewControl } from "../engine/board-camera";
import { disposeObject as dispose } from "../engine/art-pack";
import { loadIsland, landmarks, type IslandArt } from "./art";
import { createValley } from "./valley";

type Target = { type: "pad"; site: number } | { type: "spell"; id: number } | { type: "practice"; index: number };
const up = new T.Vector3(0, 1, 0);
const flat = <M extends T.Mesh>(mesh: M) => { mesh.rotation.x = -Math.PI / 2; return mesh; };
function ring(radius: number, thickness: number, color: number, opacity = 1) {
  return flat(new T.Mesh(new T.RingGeometry(radius - thickness, radius, 72),
    new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })));
}
function foundation() {
  const group = new T.Group();
  for (const [base, top, y, h, color] of [
    [.93, .86, .08, .17, 0x876b57], [.85, .88, .2, .115, 0xf9db9e], [.74, .71, .276, .06, 0x967b5d],
  ]) {
    const disk = new T.Mesh(new T.CylinderGeometry(top, base, h, 12),
      new T.MeshStandardMaterial({ color, flatShading: true }));
    disk.position.y = y;
    disk.castShadow = disk.receiveShadow = true;
    group.add(disk);
  }
  const trim = ring(.7, .048, 0xffebae);
  trim.position.y = .314;
  group.add(trim);
  return group;
}

type Shot = Battle["events"][number];
function impact(scene: T.Scene, event: Shot, battle: Battle) {
  const { x, z } = fortPoint(event.target.distance, battle.map);
  const end = new T.Vector3(x, event.target.boss ? .96 : .65, z);
  const src = battle.map.sites[event.site];
  const high = battle.towers.find(t => t.site === event.site)?.level === 2;
  const from = src ? new T.Vector3(src.x, high ? 2.12 : 1.66, src.z) : new T.Vector3(x, 6, z);
  const color = event.factor ? factorColors[event.factor] : 0xff5139;
  const root = new T.Group();
  const vector = end.clone().sub(from);
  if (event.type !== "leak") {
    for (const [width, paint, opacity] of [[.11, color, .64], [.043, 0xffffdf, 1]]) {
      const beam = new T.Mesh(new T.CylinderGeometry(width, width * .8, vector.length(), 7),
        new T.MeshBasicMaterial({ color: paint, transparent: true, opacity, depthWrite: false }));
      beam.position.lerpVectors(from, end, .5);
      beam.quaternion.setFromUnitVectors(up, vector.clone().normalize());
      root.add(beam);
    }
  }
  const ripple = ring(1, .108, color);
  ripple.position.set(x, .09, z);
  const bits = new T.InstancedMesh(new T.OctahedronGeometry(.1), new T.MeshBasicMaterial({
    color: event.type === "pop" ? 0xffe251 : color, transparent: true, depthWrite: false,
  }), event.type === "hit" ? 5 : 15);
  bits.frustumCulled = false;
  const matrix = new T.Object3D();
  root.add(ripple, bits);
  scene.add(root);
  return { root, update(age: number) {
    const p = Math.min(age / .53, 1);
    for (const part of root.children) if (part !== bits && part !== ripple) part.visible = age < .15;
    ripple.scale.setScalar(.2 + p * 1.1);
    ripple.material.opacity = 1 - p;
    for (let i = 0; i < bits.count; i++) {
      const angle = i * 2.4;
      matrix.position.copy(end).addScaledVector(up, p * (3 + i % 4) - 6 * p * p);
      matrix.position.x += Math.cos(angle) * p * 1.3;
      matrix.position.z += Math.sin(angle) * p * 1.3;
      matrix.rotation.set(i + p * 9, p * 6, p * i);
      matrix.scale.setScalar((1 - p) * 1.34);
      matrix.updateMatrix();
      bits.setMatrixAt(i, matrix.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
  } };
}

export function createFortScene(canvas: HTMLCanvasElement, labels: HTMLElement, tap: (target: Target) => void, map: FortMap) {
  const fortSites = map.sites;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const scene = new T.Scene();
  scene.background = new T.Color(0x71cacf);
  const fog = new T.Fog(0x89d5d6);
  scene.fog = fog;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const sun = new T.DirectionalLight(0xffecd1, 2.28);
  sun.position.set(-8, 15, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 13, bottom: -13, near: .1, far: 42 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .023;
  sun.shadow.bias = -.00018;
  sun.shadow.radius = 2;
  const rim = new T.DirectionalLight(0xffdfb9, .76);
  rim.position.set(5, 6, -11);
  const sky = new T.HemisphereLight(0xe0f6ff, 0xffc7a2, 1.65);
  const fill = new T.DirectionalLight(0xffdcb6, 0);
  fill.position.set(-7, 5, 6);
  scene.add(sun, rim, sky, fill);
  const valley = createValley(scene, map.path, fortSites);
  const horizon = createHorizon(scene);
  const light = {
    fog: new T.Color(0xf4b5a5), ambient: new T.Color(0xb6bcfe), ground: new T.Color(0xe6888d),
    sun: new T.Color(0xffb477), rim: new T.Color(0xff9381),
  };
  function illuminate(dusk: number) {
    fog.color.setHex(0x89d5d6).lerp(light.fog, dusk);
    sky.color.setHex(0xe0f6ff).lerp(light.ambient, dusk);
    sky.groundColor.setHex(0xffc7a2).lerp(light.ground, dusk);
    sun.color.setHex(0xffecd1).lerp(light.sun, dusk);
    sun.position.set(-8 + dusk * 21, 15 - dusk * 7, 6 - dusk * 12);
    sun.intensity = 2.28 - .36 * dusk;
    rim.color.setHex(0xffdfb9).lerp(light.rim, dusk);
    rim.intensity = .76 - .28 * dusk;
    fill.intensity = .67 * dusk;
  }
  const keep = makeKeep(), portal = makePortal();
  keep.position.set(8, 0, -2);
  keep.rotation.y = -.74;
  portal.position.set(-9, 0, 2);
  const exit = fortPoint(1, map);
  portal.rotation.y = Math.atan2(exit.x - portal.position.x, exit.z - portal.position.z);
  let gate: T.Object3D = portal;
  scene.add(keep, portal);
  const pads = fortSites.map(({ x, z }) => {
    const pad = foundation();
    pad.position.set(x, 0, z);
    scene.add(pad);
    return pad;
  });
  const range = new T.Group();
  const line = ring(1, .017, 0xfffccb, .95), area = ring(1, 1, 0xfff387, .175);
  range.position.y = .08;
  range.add(line, area);
  scene.add(range);
  const towers = new Map<number, { key: string; mesh: T.Group; crystal: T.Object3D; y: number; born: number }>();
  const slimes = new Map<number, Actor>();
  let practice: { id: number; time: number; match: boolean } | undefined;
  const padObstacles = fortSites.map(site => ({ ...site, height: .3, radius: .68 }));
  const obstructions = [
    { x: -7.4, z: -3.61, height: 2.6, radius: .8 },
    { x: 8, z: -2, height: 3.3, radius: 1.45 },
    ...padObstacles,
  ];
  const shots = new Map<Shot, ReturnType<typeof impact>>();
  const ray = new T.Raycaster(), ndc = new T.Vector2(), projected = new T.Vector3();
  let current: Battle, reduced = false, hover: number | null = null;
  let following = false, sunset = false, dusk = 0, speed = 1, tickStamp = 0;
  let jellyArt: JellyArt | undefined, spireArt: SpireArt | undefined;
  const trail = trailCamera(map.id === "foxglove" ? -1.7 : -.82);
  let width = 1, height = 1, clock = 0, last = 0, raf = 0;
  let dirty = true, active = true, stopped = false;

  // The procedural models keep every interaction available while the pack
  // streams in, or if the GPU context is recreated while offline.
  let art: IslandArt | undefined;
  let animateLandmarks: ((t: number) => void) | undefined;
  const pending = new AbortController();
  loadIsland(pending.signal).then(pack => {
    if (stopped) return;
    const detail = landmarks(pack);
    art = pack;
    dispose(keep);
    dispose(portal);
    scene.add(...detail.objects);
    gate = detail.portal;
    gate.rotation.y = portal.rotation.y;
    animateLandmarks = detail.animate;
    for (const tower of towers.values()) dispose(tower.mesh);
    towers.clear();
    if (current) sync(current, reduced);
    dirty = true;
  }).catch(error => {
    if (!stopped) console.warn("Using built-in island models.", error);
  });

  loadJellies(pending.signal).then(pack => {
    if (stopped) return;
    jellyArt = pack;
    for (const actor of slimes.values()) dispose(actor.mesh);
    slimes.clear();
    if (current) sync(current, reduced);
  }).catch(error => { if (!stopped) console.warn("Using built-in slimes.", error); });
  loadSpires(pending.signal).then(pack => {
    if (stopped) return;
    spireArt = pack;
    for (const [i, tower] of towers) if (tower.key.endsWith("-2")) {
      dispose(tower.mesh);
      towers.delete(i);
    }
    if (current) sync(current, reduced);
  }).catch(error => { if (!stopped) console.warn("Using standard tower upgrades.", error); });

  const view = boardCamera({
    width: 20.8, depth: 10, headroom: 1.8, focusHeight: .6,
    layout(w, h) {
      const portrait = w / h < .95;
      const compact = h < 500 && !portrait;
      const stacked = portrait || (w <= 740 && !compact);
      return {
        yaw: portrait ? -1.41 : -.18, pitch: portrait ? .99 : .7,
        top: compact ? 52 : stacked ? 114 : 82, bottom: compact ? 98 : stacked ? 194 : 143,
      };
    },
  }, distance => {
    boardDistance = distance;
    dirty = true;
  });
  let boardDistance = 30;
  let camera = view.camera;
  function aim(control: ViewControl) {
    if (!following || control === "home") view.aim(control);
    if (following) trail.aim(control);
    dirty = true;
  }
  function options(track: boolean, evening: boolean, fast: boolean) {
    if (track !== following) {
      following = track;
      camera = track ? trail.camera : view.camera;
      if (track) trail.aim("home");
    }
    sunset = evening;
    speed = fast ? 2 : 1;
    dirty = true;
  }
  function resize() {
    width = Math.max(canvas.clientWidth, 1);
    height = Math.max(canvas.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(2400000 / (width * height))));
    renderer.setSize(width, height, false);
    view.resize(width, height);
    trail.resize(width, height);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function sync(s: Battle, motionOff: boolean) {
    reduced = motionOff;
    dirty = true;
    if (current && (s.wave !== current.wave || s.tick < current.tick)) {
      for (const obj of slimes.values()) dispose(obj.mesh);
      slimes.clear();
    }
    if (!current || current.tick !== s.tick) tickStamp = performance.now();
    current = s;
    if (s.phase !== "build") practice = undefined;
    fortSites.forEach((_, i) => {
      const tower = s.towers.find(t => t.site === i);
      padObstacles[i].height = tower ? 1.66 + (tower.level - 1) * .5 : .3;
    });
    for (const [index, tower] of towers) {
      const next = s.towers.find(t => t.site === index);
      if (!next || tower.key !== next.factor + "-" + next.level) {
        dispose(tower.mesh);
        towers.delete(index);
      }
    }
    for (const t of s.towers) {
      if (towers.has(t.site)) continue;
      const mesh = buildSpire(t.factor, t.level, art, spireArt);
      mesh.position.y = .31;
      pads[t.site].add(mesh);
      const crystal = mesh.getObjectByName("crystal")!;
      const born = reduced || s.phase === "paused" ? clock - 1 : clock;
      towers.set(t.site, { key: t.factor + "-" + t.level, mesh, crystal, y: crystal.position.y, born });
    }
    // Two scouts near the portal preview the queue before the clock starts.
    const actors = s.phase === "build" ? s.waves[s.wave].values.slice(0, 2).map((value, i) =>
      ({ value, id: -1 - i, distance: 2.55 - 1.28 * i, boss: false })) : s.slimes;
    for (const [id, slime] of slimes) {
      if (actors.some(e => e.id === id)) continue;
      dispose(slime.mesh);
      slimes.delete(id);
    }
    for (const enemy of actors) {
      let slime = slimes.get(enemy.id);
      if (!slime || slime.value !== enemy.value) {
        if (slime) dispose(slime.mesh);
        slime = buildJelly(enemy.value, enemy.boss, enemy.id, jellyArt);
        slimes.set(enemy.id, slime);
        scene.add(slime.mesh);
      }
      const { x, z } = fortPoint(enemy.distance, map);
      slime.mesh.position.set(x, .055, z);
    }
    for (const [event, fx] of shots) {
      if (s.events.includes(event) && !reduced) continue;
      dispose(fx.root);
      shots.delete(event);
    }
    if (!reduced) for (const event of s.events) {
      if (!shots.has(event)) shots.set(event, impact(scene, event, s));
    }
  }

  function place(element: HTMLElement, x: number, y: number, z: number) {
    projected.set(x, y, z).project(camera);
    // Keep distant site buttons off the subject's face or tower crystal.
    const site = element.dataset.site;
    const behindSubject = following && site !== undefined && Number(site) !== current.inspected &&
      Math.abs(projected.x * width) < height * .47 && Math.abs(projected.y - .09) < .46;
    if (behindSubject || Math.abs(projected.z) > 1 || Math.abs(projected.x) > 1.02 || Math.abs(projected.y) > 1.02) {
      element.style.visibility = "hidden";
      return;
    }
    element.style.visibility = "";
    const px = Math.round((1 + projected.x) * width * .5);
    const py = Math.round((1 - projected.y) * height * .5);
    element.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`;
  }
  function draw(now: number) {
    if (!active || stopped) return;
    raf = requestAnimationFrame(draw);
    if (!current || (!dirty && (reduced || current.phase === "paused" || now - last < 1000 / 45))) return;
    const dt = Math.max(0, Math.min(.08, (now - last) / 1000));
    const s = current;
    const snap = reduced || s.phase === "paused";
    if (!snap) clock += dt;
    last = now;
    const targetLight = sunset ? 1 : 0;
    dusk = snap || Math.abs(targetLight - dusk) < .001 ? targetLight : T.MathUtils.damp(dusk, targetLight, 4, dt);
    illuminate(dusk);
    const distance = following ? 5 : boardDistance;
    fog.near = distance + 10;
    fog.far = distance + 55;
    horizon(clock, dusk);
    animateLandmarks?.(clock);
    const highlighted = hover ?? s.inspected;
    range.visible = highlighted !== null;
    if (highlighted !== null) {
      const data = s.towers.find(t => t.site === highlighted);
      range.scale.setScalar(data ? towerRange(data) : 3.15);
      range.position.x = fortSites[highlighted].x;
      range.position.z = fortSites[highlighted].z;
      area.material.color.setHex(factorColors[data?.factor ?? s.selected]);
    }
    for (const [index, tower] of towers) {
      tower.crystal.position.y = tower.y + .065 * Math.sin(2.6 * clock + index);
      tower.crystal.rotation.y = clock * .8;
      const age = Math.min(1, (clock - tower.born) * 3.8);
      tower.mesh.scale.y = reduced || s.phase === "paused" ? 1 : 1 - (1 - age) ** 3 + .11 * Math.sin(age * Math.PI);
    }
    // Smooth within one fixed tick. Hits and eligibility remain with the model.
    const fraction = s.phase === "run" && !reduced
      ? T.MathUtils.clamp((now - tickStamp) * speed / 50, 0, 1) : 0;
    for (const enemy of s.slimes) {
      const pos = fortPoint(enemy.distance + fraction * s.waves[s.wave].speed * (enemy.boss ? .65 : 1) / 20, map);
      const actor = slimes.get(enemy.id)!;
      actor.mesh.position.x = pos.x;
      actor.mesh.position.z = pos.z;
    }
    if (following) {
      const selected = s.inspected === null ? undefined : fortSites[s.inspected];
      const leader = slimes.get(s.slimes[0]?.id ?? -1);
      const pair = s.phase === "build" && slimes.has(-2);
      const subject = selected ?? (pair ? fortPoint(2.04, map) : leader?.mesh.position ?? fortPoint(1.5, map));
      const towerHeight = s.towers.find(t => t.site === s.inspected)?.level === 2 ? 1.55 : 1.32;
      trail.track(subject, selected ? towerHeight : leader?.boss ? 1.08 : .86, obstructions, dt, snap);
    }
    gate.visible = !following || !trail.occludes(gate.position, s.phase === "build" ? 2.1 : 1.52);
    valley(clock, dusk, following ? trail.occludes : undefined);
    for (const [id, actor] of slimes) {
      const recent = s.events.find(event => s.tick - event.tick < 4 && event.target.id === id && event.type === "hit");
      const reaction = recent ? Math.max(0, 1 - (s.tick - recent.tick + fraction) / 4) : 0;
      const { x, z } = actor.mesh.position;
      const angle = following ? Math.atan2(camera.position.x - x, camera.position.z - z) : view.angle;
      actor.animate(clock, angle, reduced, reaction);
      if (practice?.id === id && !reduced) {
        const p = Math.min(1, (clock - practice.time) / .52);
        if (practice.match) actor.mesh.position.y += 1.72 * p * (1 - p);
        else actor.mesh.rotation.y += .34 * Math.sin(4 * Math.PI * p) * (1 - p);
      }
    }
    for (const [event, fx] of shots) {
      const age = (s.tick - event.tick + fraction) / 20;
      fx.root.visible = age < .54 && (s.phase === "run" || s.phase === "paused");
      if (fx.root.visible) fx.update(age);
    }
    if (dirty || following || s.phase === "run") {
      for (const child of Array.from(labels.children) as HTMLElement[]) {
        if (child.dataset.site !== undefined) {
          const index = Number(child.dataset.site), p = fortSites[index];
          const t = s.towers.find(item => item.site === index);
          place(child, p.x, t ? 2.28 + .5 * (t.level - 1) : .36, p.z);
        } else if (child.dataset.enemy !== undefined) {
          const enemy = slimes.get(Number(child.dataset.enemy));
          if (enemy) {
            const pos = enemy.mesh.position;
            place(child, pos.x, enemy.height + (following ? Math.max(0, pos.y - .18) : 0), pos.z);
          }
        }
      }
    }
    renderer.render(scene, camera);
    dirty = false;
  }

  function pick(e: PointerEvent): Target | undefined {
    const box = canvas.getBoundingClientRect();
    ndc.set(2 * (e.clientX - box.left) / width - 1, 1 - 2 * (e.clientY - box.top) / height);
    ray.setFromCamera(ndc, camera);
    const actors = [...slimes.values()];
    const hit = ray.intersectObjects([...pads, ...actors.map(actor => actor.mesh)], true)[0];
    if (!hit) return;
    let obj = hit.object;
    while (obj.parent && obj.parent !== scene) obj = obj.parent;
    const site = pads.findIndex(pad => pad === obj);
    if (site >= 0) return { type: "pad", site };
    const id = jellyInScene(obj, slimes);
    if (id !== undefined) return id < 0 ? { type: "practice", index: -1 - id } : { type: "spell", id };
  }
  const pointers = new Map<number, {x:number; y:number}>();
  let moved = false, pinch = 0;
  const spread = () => {
    const [a,b] = [...pointers.values()];
    return Math.hypot(a.x-b.x, a.y-b.y);
  };
  function down(e: PointerEvent) {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {x:e.clientX,y:e.clientY});
    moved = pointers.size > 1;
    if (moved) pinch = spread();
  }
  function move(e: PointerEvent) {
    const previous = pointers.get(e.pointerId);
    if (!previous) {
      const target = pick(e);
      hover = target?.type === "pad" ? target.site : null;
      canvas.style.cursor = target ? "pointer" : "grab";
      dirty = true;
      return;
    }
    const dx = e.clientX - previous.x, dy = e.clientY - previous.y;
    if (!moved && Math.hypot(dx,dy) < 5) return;
    moved = true;
    hover = null;
    pointers.set(e.pointerId, {x:e.clientX,y:e.clientY});
    dirty = true;
    if (pointers.size > 1) {
      const next = spread();
      const [a, b] = [...pointers.values()];
      const rect = canvas.getBoundingClientRect();
      (following ? trail : view).zoomBy(next / Math.max(1, pinch), (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
      pinch = next;
    } else (following ? trail : view).orbit(dx, dy);
  }
  function release(e: PointerEvent) {
    if (!pointers.delete(e.pointerId) || moved || e.type !== "pointerup") return;
    const target = pick(e);
    if (target) tap(target);
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    dirty = true;
    (following ? trail : view).zoomBy(Math.exp(-e.deltaY * .0014), e.clientX - rect.left, e.clientY - rect.top);
  }
  function leave() { hover = null; dirty = true; }
  function visibility() {
    active = !document.hidden;
    cancelAnimationFrame(raf);
    if (active) { dirty = true; raf = requestAnimationFrame(draw); }
  }
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("wheel", wheel, { passive: false });
  raf = requestAnimationFrame(draw);

  return { sync, aim, options, preview(site: number | null) { hover = site; dirty = true; },
    respond(index: number) {
      const value = current.waves[current.wave].values[index];
      practice = { id: -1 - index, time: clock, match: value % current.selected === 0 };
      dirty = true;
    },
    dispose() {
      stopped = true;
      pending.abort();
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", wheel);
      sun.shadow.dispose();
      dispose(scene);
      renderer.dispose();
    },
  };
}
