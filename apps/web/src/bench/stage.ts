import {
  DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, BoxGeometry, Color, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, Vector2, Vector3, WebGLRenderer,
  type Intersection, type Material, type Object3D,
} from "three";
import { foundation } from "@brainbuilder/design-system";

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
export const linear = (t: number) => t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const fall = (t: number) => t * t;
export const snap = (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

type Tween = { time: number; seconds: number; apply: (t: number) => void; ease: (t: number) => number; done: () => void };
export type View = { yaw: number; pitch: number; distance: number; target: [number, number, number] };
export type Insets = { left: number; right: number; top: number; bottom: number };
export type StageOptions = Partial<View> & {
  reducedMotion?: boolean;
  /** How wide the subject is compared with its height. Used to keep it whole on narrow screens. */
  ratio?: number;
  yawRange?: [number, number];
  pitchRange?: [number, number];
};

/** One WebGL bench: soft light, drag to look round, tweens that finish at once under reduced motion. */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(28, 1, 0.1, 200);
  readonly renderer: WebGLRenderer;
  readonly target: Vector3;
  yaw: number;
  pitch: number;
  distance: number;
  reducedMotion: boolean;
  /** Called every frame, after tweens. */
  update: (seconds: number) => void = () => {};
  /** Called with whatever was tapped, nearest first. */
  onTap: (hits: Intersection[]) => void = () => {};
  /** Return true to take over a drag that starts on this object. */
  onGrab: (hits: Intersection[]) => boolean = () => false;
  onDrag: (dx: number, dy: number) => void = () => {};
  onRelease: () => void = () => {};
  /** Finish every tween at once. Pressing a key while something runs skips to the end of it. */
  hurry = false;

  private readonly tweens = new Set<Tween>();
  private readonly ray = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly observer: IntersectionObserver | null;
  private readonly sizes: ResizeObserver | null;
  private insets: Insets = { left: 0, right: 0, top: 0, bottom: 0 };
  private drag: { x: number; y: number; startX: number; startY: number; held: boolean } | null = null;
  private spin = 0;
  private fit = 1;
  private width = 1;
  private height = 1;
  private visible = true;
  private disposed = false;
  private last = 0;
  private request = 0;
  /** Goes up when the device can't keep up: first fewer pixels, then no shadows. */
  private thrift = 0;
  private late = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly options: StageOptions = {}) {
    this.yaw = options.yaw ?? 0.35;
    this.pitch = options.pitch ?? 0.2;
    this.distance = options.distance ?? 16;
    this.target = new Vector3(...(options.target ?? [0, 2, 0]));
    this.reducedMotion = options.reducedMotion ?? false;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.light();
    canvas.addEventListener("pointerdown", this.down);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.up);
    canvas.addEventListener("pointercancel", this.cancel);
    this.observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
    });
    this.observer?.observe(canvas);
    this.sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => this.resize());
    this.sizes?.observe(canvas);
    this.resize();
    this.request = requestAnimationFrame(this.loop);
  }

  private light() {
    const room = new Scene();
    room.background = new Color("#5566d8");
    const panel = (color: string, strength: number, position: [number, number, number], size: [number, number, number]) => {
      const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength) }));
      mesh.position.set(...position);
      room.add(mesh);
    };
    panel("#ffffff", 5, [0, 9, 3], [9, 0.2, 6]);
    panel("#ffffff", 3.2, [-9, 3, 4], [0.2, 7, 5]);
    panel("#cdd6ff", 2, [9, 2, 2], [0.2, 6, 6]);
    panel("#ffffff", 1.2, [0, 1, 11], [10, 3, 0.2]);
    panel("#22308f", 1, [0, -6, 0], [30, 0.2, 30]);
    const generator = new PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(room, 0.03).texture;
    this.scene.environmentIntensity = 0.62;
    generator.dispose();
    disposeTree(room);

    this.scene.background = new Color(foundation.bench.field);
    this.scene.add(new HemisphereLight("#ffffff", "#c9d0ff", 1.45));
    const sun = new DirectionalLight("#fff4e0", 2.7);
    sun.position.set(-6, 14, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 60 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 6;
    this.scene.add(sun, sun.target);
    const floor = new Mesh(new PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new ShadowMaterial({ color: "#0a1470", opacity: 0.45 }));
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  resize() {
    const width = this.canvas.clientWidth || 1;
    const height = this.canvas.clientHeight || 1;
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [width < 700 ? 1.75 : 2, 1, 0.7][this.thrift]));
    this.renderer.setSize(width, height, false);
    const { left, right, top, bottom } = this.insets;
    const freeWidth = Math.max(60, width - left - right);
    const freeHeight = Math.max(60, height - top - bottom);
    // Keep the machine the same size inside the free area, whatever its shape.
    this.fit = Math.max(height / freeHeight, (height / freeWidth) * (this.options.ratio ?? 1));
    this.camera.aspect = width / height;
    this.camera.setViewOffset(width, height, (right - left) / 2, (bottom - top) / 2, width, height);
    this.camera.updateProjectionMatrix();
  }

  setRatio(ratio: number) {
    this.options.ratio = ratio;
    this.resize();
  }
  /** Tell the camera which parts of the canvas are covered by panels. */
  setInsets(insets: Partial<Insets>) {
    this.insets = { left: 0, right: 0, top: 0, bottom: 0, ...insets };
    this.resize();
  }

  tween(seconds: number, apply: (t: number) => void, ease = easeInOut) {
    // With reduced motion things are simply where they end up.
    if (this.reducedMotion) { apply(1); return Promise.resolve(); }
    return new Promise<void>((done) => {
      this.tweens.add({ time: 0, seconds, apply, ease, done });
    });
  }
  wait(seconds: number) {
    return this.tween(seconds, () => {}, linear);
  }
  look(to: Partial<View>, seconds = 0.9) {
    const from = { yaw: this.yaw, pitch: this.pitch, distance: this.distance, target: this.target.clone() };
    const target = to.target ? new Vector3(...to.target) : from.target;
    this.spin = 0;
    return this.tween(seconds, (t) => {
      this.yaw = lerp(from.yaw, to.yaw ?? from.yaw, t);
      this.pitch = lerp(from.pitch, to.pitch ?? from.pitch, t);
      this.distance = lerp(from.distance, to.distance ?? from.distance, t);
      this.target.lerpVectors(from.target, target, t);
    });
  }
  /** Screen position of a point in the scene, in CSS pixels. */
  project(point: Vector3) {
    const p = point.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.width, y: ((1 - p.y) / 2) * this.height };
  }

  frame(seconds: number) {
    for (const tween of [...this.tweens]) {
      tween.time += this.hurry ? seconds * 12 : seconds;
      const t = clamp(tween.time / tween.seconds);
      tween.apply(tween.ease(t));
      if (t >= 1) {
        this.tweens.delete(tween);
        tween.done();
      }
    }
    if (!this.drag && !this.reducedMotion) {
      this.yaw += this.spin;
      this.spin *= 0.92;
    }
    const [minYaw, maxYaw] = this.options.yawRange ?? [-Infinity, Infinity];
    const [minPitch, maxPitch] = this.options.pitchRange ?? [-0.02, 1.1];
    this.yaw = clamp(this.yaw, minYaw, maxYaw);
    this.pitch = clamp(this.pitch, minPitch, maxPitch);
    this.update(seconds);
    const far = this.distance * this.fit;
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * Math.cos(this.pitch) * far,
      this.target.y + Math.sin(this.pitch) * far,
      this.target.z + Math.cos(this.yaw) * Math.cos(this.pitch) * far,
    );
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
  }
  private readonly loop = (now: number) => {
    if (this.disposed) return;
    this.request = requestAnimationFrame(this.loop);
    const passed = (now - (this.last || now)) / 1000;
    this.last = now;
    if (!this.visible || document.hidden) return;
    this.frame(Math.min(0.1, passed));
    // A pause of a second or more is a hidden tab or a busy page, not a slow one.
    this.late = passed > 0.055 && passed < 1 ? this.late + 1 : Math.max(0, this.late - 1);
    if (this.late > 14 && this.thrift < 2) this.economise();
  };
  private economise() {
    this.thrift += 1;
    this.late = 0;
    if (this.thrift === 2) this.scene.traverse((node) => { if (node instanceof DirectionalLight) node.castShadow = false; });
    this.resize();
  }

  private hits(event: PointerEvent) {
    const box = this.canvas.getBoundingClientRect();
    this.pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    this.ray.setFromCamera(this.pointer, this.camera);
    return this.ray.intersectObjects(this.scene.children, true);
  }
  private readonly down = (event: PointerEvent) => {
    if (event.button) return;
    const { clientX: x, clientY: y } = event;
    this.drag = { x, y, startX: x, startY: y, held: this.onGrab(this.hits(event)) };
    this.canvas.setPointerCapture?.(event.pointerId);
  };
  private readonly move = (event: PointerEvent) => {
    if (!this.drag) return;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    this.drag.x = event.clientX;
    this.drag.y = event.clientY;
    if (this.drag.held) return this.onDrag(dx, dy);
    this.spin = -dx * 0.006;
    this.yaw += this.spin;
    this.pitch += dy * 0.004;
  };
  private readonly up = (event: PointerEvent) => {
    const drag = this.drag;
    this.drag = null;
    if (!drag) return;
    if (drag.held) return this.onRelease();
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) this.onTap(this.hits(event));
  };
  private readonly cancel = () => {
    if (this.drag?.held) this.onRelease();
    this.drag = null;
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.request);
    this.observer?.disconnect();
    this.sizes?.disconnect();
    this.canvas.removeEventListener("pointerdown", this.down);
    this.canvas.removeEventListener("pointermove", this.move);
    this.canvas.removeEventListener("pointerup", this.up);
    this.canvas.removeEventListener("pointercancel", this.cancel);
    disposeTree(this.scene);
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

export function disposeTree(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh;
    mesh.geometry?.dispose();
    const materials: Material[] = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    for (const material of materials) material.dispose();
  });
}
