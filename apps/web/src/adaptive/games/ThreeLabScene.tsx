import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { animate, type JSAnimation } from "animejs";
import {
  tileColors,
  type LabAction,
  type LabState,
} from "@brainbuilder/learning-model";
import { useReducedMotion } from "./motion";

type Props = { state: LabState; onAction: (action: LabAction) => void };
export default function ThreeLabScene({ state, onAction }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef({ state, onAction });
  current.current = { state, onAction };
  const update = useRef<(() => void) | null>(null);
  const [available, setAvailable] = useState(true);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  useEffect(() => {
    const mount = host.current;
    if (!mount || typeof WebGLRenderingContext === "undefined") {
      setAvailable(false);
      return;
    }
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setAvailable(false);
      return;
    }
    let disposed = false;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-6, 6, 4, -4, 0.1, 100);
    camera.position.set(6, 8, 13);
    camera.lookAt(0, 1, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xf4eddf, 1);
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xfff8e6, 0x688579, 2.5));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(-3, 9, 6);
    scene.add(light);
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const boxes: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[] =
      [];
    const pickable: THREE.Object3D[] = [];
    let animations: JSAnimation[] = [];
    const render = () => {
      if (!disposed) renderer.render(scene, camera);
    };
    const material = (color: string | number) => {
      const value = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        transparent: true,
      });
      materials.push(value);
      return value;
    };
    function box(w: number, h: number, d: number, color: string | number) {
      const geometry = new THREE.BoxGeometry(w, h, d);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material(color));
      scene.add(mesh);
      return mesh;
    }
    function sphere(radius: number, color: string | number) {
      const geometry = new THREE.SphereGeometry(radius, 20, 12);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material(color));
      scene.add(mesh);
      return mesh;
    }
    function label(text: string, parent: THREE.Object3D, y = 0.9) {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 96;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = "bold 64px sans-serif";
      ctx.fillStyle = "#29251f";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 128, 48);
      const texture = new THREE.CanvasTexture(canvas);
      textures.push(texture);
      const spriteMaterial = new THREE.SpriteMaterial({
        map: texture,
        depthTest: false,
      });
      materials.push(spriteMaterial);
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(1.2, 0.45, 1);
      sprite.position.y = y;
      parent.add(sprite);
    }
    const board = box(11.5, 0.16, 3.6, "#ded3ba");
    board.position.y = -0.6;
    let drop: THREE.Mesh | undefined;
    if (state.kind === "search") {
      state.values.forEach((value, i) => {
        const mesh = box(1.03, 0.75, 1.15, "#398a80");
        mesh.position.set((i - 3) * 1.45, 0, 0);
        mesh.userData.action = { type: "inspect", index: i };
        mesh.userData.active = true;
        pickable.push(mesh);
        boxes.push(mesh);
        label(String(value), mesh);
      });
    } else if (state.kind === "stack") {
      for (let i = 0; i < 6; i++) {
        const mesh = box(2.4, 0.55, 1.5, "#398a80");
        mesh.position.set(0, i * 0.65, 0);
        mesh.userData.action = { type: "pick-stack", index: i };
        pickable.push(mesh);
        boxes.push(mesh);
      }
    } else {
      const pond = box(3, 0.14, 2.3, "#4c9f9d");
      pond.position.set(-3.6, -0.43, 0);
      pond.userData.action = { type: "collect" };
      pond.userData.active = true;
      pickable.push(pond);
      const sun = sphere(0.52, "#daa245");
      sun.position.set(-3.8, 2.6, -0.3);
      sun.userData.action = { type: "heat" };
      sun.userData.active = true;
      pickable.push(sun);
      label("Warm", sun, 0.85);
      [-0.65, 0, 0.65].forEach((x, i) => {
        const cloud = sphere(i === 1 ? 0.78 : 0.59, "#fff9ec");
        cloud.position.set(x + 0.4, 2.45, 0);
        cloud.userData.action = { type: "cool" };
        cloud.userData.active = true;
        pickable.push(cloud);
      });
      const rain = sphere(0.3, "#66afba");
      rain.scale.set(0.7, 1.4, 0.7);
      rain.position.set(3.1, 1.3, 0);
      rain.userData.action = { type: "rain" };
      rain.userData.active = true;
      pickable.push(rain);
      label("Rain", rain, 0.7);
      drop = sphere(0.28, "#17796f");
      drop.position.set(-3.6, 0, 0.5);
    }
    function move(target: object, values: Record<string, number>) {
      if (reducedRef.current) {
        Object.assign(target, values);
        return;
      }
      animations.push(
        animate(target, {
          ...values,
          duration: 420,
          ease: "out(3)",
          onRender: render,
        }),
      );
    }
    function sync() {
      if (disposed) return;
      animations.forEach((a) => a.cancel());
      animations = [];
      const s = current.current.state;
      if (s.kind === "search")
        boxes.forEach((mesh, i) => {
          const active = i >= s.low && i <= s.high;
          mesh.userData.active = active && !s.roundSolved && !s.complete;
          mesh.material.color.set(s.inspected === i ? "#d4a449" : "#398a80");
          mesh.material.opacity = active ? 1 : 0.16;
          move(mesh.position, {
            y: active ? (s.inspected === i ? 0.5 : 0) : -0.4,
          });
          move(mesh.scale, { y: active ? 1 : 0.18 });
        });
      if (s.kind === "stack")
        boxes.forEach((mesh, i) => {
          mesh.userData.active =
            i < s.tiles.length && !s.roundSolved && !s.complete;
          mesh.material.color.set(tileColors[s.tiles[i]] ?? "#ddd2bb");
          move(mesh.scale, {
            x: i < s.tiles.length ? 1 : 0.001,
            y: i < s.tiles.length ? 1 : 0.001,
            z: i < s.tiles.length ? 1 : 0.001,
          });
        });
      if (s.kind === "water" && drop) {
        const positions = [
          [-3.6, 0],
          [-1.8, 2.1],
          [0.4, 2.8],
          [3.1, 0.5],
          [-3.6, 0],
        ];
        move(drop.position, {
          x: positions[s.phase][0],
          y: positions[s.phase][1],
        });
        move(drop.scale, {
          x: s.phase === 1 ? 0.55 : 1,
          y: s.phase === 3 ? 1.5 : 1,
          z: s.phase === 1 ? 0.55 : 1,
        });
      }
      render();
    }
    const size = () => {
      const width = mount.clientWidth || 600;
      const height = mount.clientHeight || 280;
      const halfWidth = Math.max(6, (3.5 * width) / height);
      const halfHeight = (halfWidth * height) / width;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down: { x: number; y: number; id: number } | null = null;
    const pointerDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const pointerUp = (e: PointerEvent) => {
      const start = down;
      down = null;
      if (
        !start ||
        start.id !== e.pointerId ||
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8
      )
        return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        (-(e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(
        pickable.filter((o) => o.userData.active),
        false,
      )[0];
      if (hit)
        current.current.onAction(hit.object.userData.action as LabAction);
    };
    const cancelPointer = () => {
      down = null;
    };
    const loseContext = (event: Event) => {
      event.preventDefault();
      animations.forEach((a) => a.cancel());
      setAvailable(false);
    };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", cancelPointer);
    renderer.domElement.addEventListener("webglcontextlost", loseContext);
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(size);
    observer?.observe(mount);
    window.addEventListener("resize", size);
    update.current = sync;
    try {
      size();
      sync();
    } catch {
      setAvailable(false);
    }
    return () => {
      disposed = true;
      update.current = null;
      animations.forEach((a) => a.cancel());
      observer?.disconnect();
      window.removeEventListener("resize", size);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", cancelPointer);
      renderer.domElement.removeEventListener("webglcontextlost", loseContext);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [state.kind, available]);
  useEffect(() => {
    update.current?.();
  }, [state, reduced]);
  return available ? (
    <div className="lab-viewport" ref={host} aria-hidden="true" />
  ) : (
    <p className="lab-render-note">
      3D is unavailable here. All game actions work with the controls below.
    </p>
  );
}
