import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { animate, type JSAnimation } from "animejs";
import type {
  WorldConnection,
  WorldDefinition,
  WorldId,
  WorldState,
} from "@brainbuilder/learning-model";
import { buildDioramaScene, createResourceStore, LAB_COLORS, type DioramaBuild } from "./scene/authoring";
import { useWorldReducedMotion } from "./world-motion";

type Props = {
  worldId: WorldId;
  definition: WorldDefinition;
  state: WorldState;
  connections: WorldConnection[];
  rotateMode: boolean;
  viewCommand?: {
    id: number;
    type: "left" | "right" | "in" | "out" | "fit" | "reset";
  };
  onSelectStation: (stationId: string) => void;
  onUnavailable?: () => void;
};

type ViewCommand = NonNullable<Props["viewCommand"]>["type"];

function pairKey(from: string, to: string) {
  return [from, to].sort().join("::");
}

function setMaterialColor(material: THREE.Material, color: number) {
  const value = material as THREE.Material & {
    color?: THREE.Color;
    emissive?: THREE.Color;
  };
  value.color?.setHex(color);
  value.emissive?.setHex(color);
}

function setMaterialOpacity(material: THREE.Material, opacity: number) {
  const value = material as THREE.Material & {
    opacity?: number;
    transparent?: boolean;
    needsUpdate?: boolean;
  };
  if (typeof value.opacity === "number") value.opacity = opacity;
  if (typeof value.transparent === "boolean") value.transparent = opacity < 1;
  value.needsUpdate = true;
}

function endpointPosition(
  worldId: WorldId,
  stationId: string | undefined,
  build: DioramaBuild,
) {
  if (!stationId) return null;
  const position = build.stationById.get(stationId);
  if (!position) return null;
  if (worldId === "network") return position.clone().setY(position.y + 1.62);
  const lift =
    {
      pond: 0.46,
      air: 0.56,
      cloud: 1.42,
      hillside: 0.56,
      soil: 0.22,
      aquifer: 0.22,
    }[stationId] ?? 0.46;
  return position.clone().setY(position.y + lift);
}

/**
 * A demand-rendered Three.js adapter for the authored exploration worlds.
 *
 * The semantic station, route, and action controls live beside this canvas in
 * ExplorationWorld.tsx. The canvas only presents the same model state and
 * reports station picks back to that reducer.
 */
export default function WorldDiorama({
  worldId,
  definition,
  state,
  connections,
  rotateMode,
  viewCommand,
  onSelectStation,
  onUnavailable,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(true);
  const reduced = useWorldReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const rotateRef = useRef(rotateMode);
  rotateRef.current = rotateMode;
  const current = useRef({ state, connections, onSelectStation });
  current.current = { state, connections, onSelectStation };
  const syncRef = useRef<(() => void) | null>(null);
  const viewRef = useRef<(() => void) | null>(null);
  const commandRef = useRef<((type: ViewCommand) => void) | null>(null);

  useEffect(() => {
    const mount = host.current;
    if (
      !mount ||
      typeof window === "undefined" ||
      typeof WebGLRenderingContext === "undefined"
    ) {
      setAvailable(false);
      onUnavailable?.();
      return;
    }

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let observer: ResizeObserver | null = null;
    let animations: JSAnimation[] = [];
    let transitionToken = 0;
    let frameCount = 0;
    let disposeResources: (() => void) = () => undefined;
    const resources = createResourceStore();
    const pickable: THREE.Object3D[] = [];
    const scene = new THREE.Scene();
    // A slightly wider lens keeps the full authored island legible on narrow
    // canvases while the projected fit below preserves label margins.
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    const cameraTarget = new THREE.Vector3(0, 0.9, 0);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let build: DioramaBuild | null = null;
    let yaw = 0.55;
    let pitch = 0.57;
    let distance = 16;
    let fitDistance = 16;
    let down: {
      x: number;
      y: number;
      lastX: number;
      lastY: number;
      pointerId: number;
      rotate: boolean;
      moved: boolean;
    } | null = null;

    // These are initialized before the cleanup closure so an initialization
    // exception can remove every listener without touching a TDZ binding.
    let size = () => undefined;
    let pointerDown: (event: PointerEvent) => void = () => undefined;
    let pointerMove: (event: PointerEvent) => void = () => undefined;
    let pointerUp: (event: PointerEvent) => void = () => undefined;
    let pointerCancel: () => void = () => undefined;
    let contextLost: (event: Event) => void = () => undefined;

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      transitionToken += 1;
      syncRef.current = null;
      viewRef.current = null;
      commandRef.current = null;
      down = null;
      animations.forEach((animation) => animation.cancel());
      animations = [];
      observer?.disconnect();
      observer = null;
      window.removeEventListener("resize", size);
      const canvas = renderer?.domElement;
      canvas?.removeEventListener("pointerdown", pointerDown);
      canvas?.removeEventListener("pointermove", pointerMove);
      canvas?.removeEventListener("pointerup", pointerUp);
      canvas?.removeEventListener("pointercancel", pointerCancel);
      canvas?.removeEventListener("lostpointercapture", pointerCancel);
      canvas?.removeEventListener("webglcontextlost", contextLost);
      window.removeEventListener("blur", pointerCancel);
      document.removeEventListener("visibilitychange", pointerCancel);
      resources.geometries.forEach((geometry) => geometry.dispose());
      resources.materials.forEach((material) => material.dispose());
      resources.textures.forEach((texture) => texture.dispose());
      if (renderer) {
        renderer.dispose();
        try {
          renderer.forceContextLoss();
        } catch {
          // Renderer.dispose remains sufficient where WEBGL_lose_context is absent.
        }
        renderer.domElement.remove();
      }
      renderer = null;
    };
    disposeResources = dispose;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
      const mobile =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 767px)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
      renderer.setClearColor(LAB_COLORS.canvas, 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;

      const canvas = renderer.domElement;
      canvas.className = "world-scene-canvas";
      canvas.dataset.worldId = worldId;
      canvas.dataset.rotate = String(rotateRef.current);
      canvas.setAttribute("aria-hidden", "true");
      canvas.setAttribute("role", "presentation");
      canvas.style.touchAction = rotateRef.current ? "none" : "pan-y";
      mount.appendChild(canvas);

      const debugEnabled =
        typeof window.location?.search === "string" &&
        new URLSearchParams(window.location.search).get("worldDebug") === "1";
      if (debugEnabled) canvas.dataset.worldDebug = "1";

      scene.background = new THREE.Color(LAB_COLORS.canvas);
      scene.add(new THREE.HemisphereLight(0xd5f3f6, LAB_COLORS.void, 1.7));
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
      keyLight.position.set(-6, 10, 7);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(LAB_COLORS.cyanSoft, 1.15);
      rimLight.position.set(7, 5, -6);
      scene.add(rimLight);
      const beaconLight = new THREE.PointLight(LAB_COLORS.cyan, 0.55, 14, 2);
      beaconLight.position.set(0, 3.2, 0);
      scene.add(beaconLight);

      build = buildDioramaScene({
        scene,
        definition,
        connections,
        worldId,
        resources,
        pickable,
      });
      scene.updateMatrixWorld(true);
      const contentBounds = new THREE.Box3().setFromObject(scene);
      // Sprites are intentionally depth-independent and therefore do not always
      // contribute their screen-space width to Box3. Expand the authored bounds
      // a little for readable labels before fitting the actual corners.
      contentBounds.expandByScalar(0.62);

      const render = () => {
        if (disposed || !renderer) return;
        renderer.render(scene, camera);
        if (!debugEnabled) return;
        const info = renderer.info;
        canvas.dataset.worldDebugCalls = String(info.render.calls);
        canvas.dataset.worldDebugTriangles = String(info.render.triangles);
        canvas.dataset.worldDebugGeometries = String(info.memory.geometries);
        canvas.dataset.worldDebugTextures = String(info.memory.textures);
        canvas.dataset.worldDebugCamera = JSON.stringify({ distance, aspect: camera.aspect, fov: camera.fov, bounds: [contentBounds.min.toArray(), contentBounds.max.toArray()] });
        frameCount += 1;
        canvas.dataset.worldDebugRenderCount = String(frameCount);
      };

      const updateCamera = () => {
        const horizontal = Math.cos(pitch) * distance;
        camera.position.set(
          cameraTarget.x + Math.sin(yaw) * horizontal,
          cameraTarget.y + Math.sin(pitch) * distance,
          cameraTarget.z + Math.cos(yaw) * horizontal,
        );
        camera.lookAt(cameraTarget);
        render();
      };

      const fitView = () => {
        const verticalFov = THREE.MathUtils.degToRad(camera.fov);
        const horizontalFov =
          2 * Math.atan(Math.tan(verticalFov / 2) * Math.max(camera.aspect, 0.1));
        cameraTarget.copy(contentBounds.getCenter(new THREE.Vector3()));
        const toCamera = new THREE.Vector3(
          Math.sin(yaw) * Math.cos(pitch),
          Math.sin(pitch),
          Math.cos(yaw) * Math.cos(pitch),
        );
        const forward = toCamera.clone().multiplyScalar(-1);
        const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
        const up = right.clone().cross(forward).normalize();
        const horizontalSlope = Math.max(Math.tan(horizontalFov / 2), 0.12);
        const verticalSlope = Math.max(Math.tan(verticalFov / 2), 0.12);
        // Fit the actual kit rather than empty corners of its enclosing box.
        // The circular foundation otherwise leaves most of a phone canvas unused.
        const samples: Array<{ right: number; up: number; depth: number }> = [];
        const point = new THREE.Vector3();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            const positions = object.geometry.getAttribute("position");
            if (!positions) return;
            for (let index = 0; index < positions.count; index += 1) {
              point.fromBufferAttribute(positions, index).applyMatrix4(object.matrixWorld).sub(cameraTarget);
              samples.push({ right: right.dot(point), up: up.dot(point), depth: toCamera.dot(point) });
            }
          } else if (object instanceof THREE.Sprite) {
            object.getWorldPosition(point).sub(cameraTarget);
            const scale = object.getWorldScale(new THREE.Vector3());
            for (const x of [-1, 1]) for (const y of [-1, 1]) samples.push({
              right: right.dot(point) + x * scale.x * 0.55,
              up: up.dot(point) + y * scale.y * 0.55,
              depth: toCamera.dot(point),
            });
          }
        });
        if (!samples.length) return;
        const middleRight = (Math.min(...samples.map((sample) => sample.right)) + Math.max(...samples.map((sample) => sample.right))) / 2;
        const middleUp = (Math.min(...samples.map((sample) => sample.up)) + Math.max(...samples.map((sample) => sample.up))) / 2;
        cameraTarget.addScaledVector(right, middleRight).addScaledVector(up, middleUp);
        let requiredDistance = 0;
        samples.forEach((sample) => {
          requiredDistance = Math.max(requiredDistance,
            sample.depth + Math.abs(sample.right - middleRight) / (horizontalSlope * 0.9),
            sample.depth + Math.abs(sample.up - middleUp) / (verticalSlope * 0.88));
        });
        fitDistance = Math.max(9, requiredDistance);
        distance = fitDistance;
        updateCamera();
      };

      const applyViewCommand = (type: ViewCommand) => {
        if (type === "left") yaw -= 0.24;
        if (type === "right") yaw += 0.24;
        if (type === "in") distance = Math.max(9, distance - 1.2);
        if (type === "out") distance = Math.min(Math.max(40, fitDistance + 20), distance + 1.2);
        if (type === "fit") {
          fitView();
          return;
        }
        if (type === "reset") {
          yaw = 0.55;
          pitch = 0.57;
          fitView();
          return;
        }
        updateCamera();
      };

      const moveObject = (
        target: THREE.Object3D,
        values: { x: number; y: number; z: number },
      ) => {
        if (reducedRef.current) {
          target.position.set(values.x, values.y, values.z);
          render();
          return;
        }
        const token = transitionToken;
        const animation = animate(target.position, {
          x: values.x,
          y: values.y,
          z: values.z,
          duration: 460,
          ease: "out(3)",
          onUpdate: () => {
            if (token === transitionToken) render();
          },
        });
        animations.push(animation);
      };

      const sync = () => {
        if (disposed || !build) return;
        transitionToken += 1;
        animations.forEach((animation) => animation.cancel());
        animations = [];
        const live = current.current.state;
        const selectedId = live.selected ? String(live.selected) : "";
        build.stationMarkers.forEach((marker, stationId) => {
          const selected = stationId === selectedId;
          marker.scale.setScalar(selected ? 1.22 : 1);
          marker.traverse((child) => {
            if (!(child instanceof THREE.Mesh) || !child.userData.stationAccent) return;
            setMaterialColor(child.material, selected ? LAB_COLORS.amber : LAB_COLORS.cyan);
          });
        });

        const route = Array.isArray(live.route) ? live.route.map(String) : [];
        const routePairs = new Set<string>();
        for (let index = 1; index < route.length; index += 1) {
          routePairs.add(pairKey(route[index - 1], route[index]));
        }
        build.links.forEach((entry) => {
          const liveEdge = current.current.connections.find(
            (candidate) =>
              pairKey(candidate.from, candidate.to) ===
              pairKey(entry.connection.from, entry.connection.to),
          );
          const blocked = Boolean(liveEdge?.blocked ?? entry.connection.blocked);
          const highlighted = routePairs.has(
            pairKey(entry.connection.from, entry.connection.to),
          );
          setMaterialColor(
            entry.material,
            blocked
              ? LAB_COLORS.coral
              : highlighted
                ? LAB_COLORS.route
                : LAB_COLORS.cyanDeep,
          );
          setMaterialOpacity(entry.material, blocked ? 0.34 : highlighted ? 1 : 0.72);
          entry.barrier.visible = blocked;
          entry.label.visible = true;
          if (entry.closedLabel) entry.closedLabel.visible = blocked;
          if (entry.trace) entry.trace.visible = highlighted && !blocked;
        });

        const endpoint = endpointPosition(worldId, route.at(-1), build);
        if (worldId === "watershed" && build.waterMarker && endpoint) {
          moveObject(build.waterMarker, endpoint);
          if (build.waterMarkerLabel) build.waterMarkerLabel.visible = true;
        }
        if (worldId === "network" && build.packetMarker && endpoint) {
          moveObject(build.packetMarker, endpoint);
          if (build.packetMarkerLabel) build.packetMarkerLabel.visible = true;
        }
        updateCamera();
      };

      const updateMatrices = () => {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
      };

      const pickStation = (event: PointerEvent) => {
        const bounds = canvas.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return;
        pointer.set(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
        );
        updateMatrices();
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(pickable, true)[0];
        if (!hit) return;
        let object: THREE.Object3D | null = hit.object;
        while (object && !object.userData.stationId) object = object.parent;
        const stationId = object?.userData.stationId;
        if (typeof stationId !== "string") return;
        const station = definition.stations.find((candidate) => candidate.id === stationId);
        if (station) current.current.onSelectStation(station.id);
      };

      pointerDown = (event) => {
        down = {
          x: event.clientX,
          y: event.clientY,
          lastX: event.clientX,
          lastY: event.clientY,
          pointerId: event.pointerId,
          rotate: rotateRef.current,
          moved: false,
        };
        if (rotateRef.current) canvas.setPointerCapture(event.pointerId);
      };
      pointerMove = (event) => {
        const start = down;
        if (!start || start.pointerId !== event.pointerId || !start.rotate) return;
        const dx = event.clientX - start.lastX;
        const dy = event.clientY - start.lastY;
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        start.moved = true;
        yaw -= dx * 0.008;
        pitch = Math.max(0.2, Math.min(1.1, pitch + dy * 0.006));
        start.lastX = event.clientX;
        start.lastY = event.clientY;
        updateCamera();
      };
      pointerUp = (event) => {
        const start = down;
        down = null;
        if (!start || start.pointerId !== event.pointerId) return;
        const moved =
          start.moved || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8;
        if (!moved) pickStation(event);
        if (start.rotate && canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      };
      pointerCancel = () => {
        down = null;
      };
      contextLost = (event) => {
        event.preventDefault();
        disposeResources();
        setAvailable(false);
        onUnavailable?.();
      };

      canvas.addEventListener("pointerdown", pointerDown);
      canvas.addEventListener("pointermove", pointerMove);
      canvas.addEventListener("pointerup", pointerUp);
      canvas.addEventListener("pointercancel", pointerCancel);
      canvas.addEventListener("lostpointercapture", pointerCancel);
      canvas.addEventListener("webglcontextlost", contextLost);
      window.addEventListener("blur", pointerCancel);
      document.addEventListener("visibilitychange", pointerCancel);
      size = () => {
        if (disposed || !renderer) return;
        const width = mount.clientWidth || 640;
        const height = mount.clientHeight || 380;
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        fitView();
      };
      observer =
        typeof ResizeObserver === "undefined" ? null : new ResizeObserver(size);
      observer?.observe(mount);
      window.addEventListener("resize", size);
      // ResizeObserver receives the callback after this assignment; the initial
      // measurement is explicit so a zero-observer browser still renders.
      size();
      syncRef.current = sync;
      viewRef.current = updateCamera;
      commandRef.current = applyViewCommand;
      sync();
    } catch {
      disposeResources();
      setAvailable(false);
      onUnavailable?.();
      return () => undefined;
    }

    return () => disposeResources();
  }, [definition.id, onUnavailable, worldId]);

  useEffect(() => {
    const canvas = host.current?.querySelector<HTMLCanvasElement>("canvas");
    if (!canvas) return;
    rotateRef.current = rotateMode;
    canvas.dataset.rotate = String(rotateMode);
    canvas.style.touchAction = rotateMode ? "none" : "pan-y";
    viewRef.current?.();
  }, [rotateMode]);

  useEffect(() => {
    if (!viewCommand) return;
    commandRef.current?.(viewCommand.type);
  }, [viewCommand]);

  useEffect(() => {
    syncRef.current?.();
  }, [state, connections, reduced]);

  if (!available) {
    return (
      <div className="world-render-fallback" role="status">
        <div>
          <strong>Use the world map below.</strong>
          <p>
            The 3D preview is unavailable in this browser. Station buttons and mission
            actions remain fully playable.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={host} className="world-diorama-host" aria-hidden="true" />;
}
