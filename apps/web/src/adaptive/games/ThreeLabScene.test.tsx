import { render, fireEvent, screen } from "@testing-library/react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import * as THREE from "three";
import { actOnLab, createLab } from "@brainbuilder/learning-model";
import ThreeLabScene from "./ThreeLabScene";
const gpu = vi.hoisted(() => ({
  created: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
  contextLost: vi.fn(),
  fail: false,
}));
vi.mock("three", async (importOriginal) => {
  const actual = await importOriginal<typeof import("three")>();
  return {
    ...actual,
    WebGLRenderer: class {
      domElement = document.createElement("canvas");
      constructor() {
        if (gpu.fail) throw new Error("GPU unavailable");
        gpu.created();
      }
      setPixelRatio() {}
      setClearColor() {}
      setSize() {}
      render(scene: THREE.Scene, camera: THREE.Camera) {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        gpu.render(scene, camera);
      }
      dispose() {
        gpu.dispose();
      }
      forceContextLoss() {
        gpu.contextLost();
      }
    },
  };
});
beforeEach(() => {
  gpu.fail = false;
  vi.clearAllMocks();
  vi.stubGlobal("WebGLRenderingContext", function WebGLRenderingContext() {});
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    fillText() {},
  } as unknown as CanvasRenderingContext2D);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("Three.js scene adapter", () => {
  it("raycasts real geometry into semantic actions and updates one persistent scene", () => {
    const act = vi.fn();
    const initial = createLab("search");
    const view = render(<ThreeLabScene state={initial} onAction={act} />);
    const [scene, camera] = gpu.render.mock.lastCall as [
      THREE.Scene,
      THREE.Camera,
    ];
    const middle = scene.children.find(
      (child) => child.userData.action?.index === 3,
    )!;
    const position = middle
      .getWorldPosition(new THREE.Vector3())
      .project(camera);
    const canvas = view.container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 600, 280),
    );
    const event = {
      clientX: (position.x + 1) * 300,
      clientY: (1 - position.y) * 140,
      bubbles: true,
      button: 0,
    };
    fireEvent(canvas, new MouseEvent("pointerdown", event));
    fireEvent(canvas, new MouseEvent("pointerup", event));
    expect(act).toHaveBeenCalledExactlyOnceWith({ type: "inspect", index: 3 });
    const next = actOnLab(actOnLab(initial, { type: "inspect", index: 3 }), {
      type: "right",
    });
    view.rerender(<ThreeLabScene state={next} onAction={act} />);
    expect(gpu.created).toHaveBeenCalledTimes(1);
    expect(gpu.render.mock.lastCall?.[0]).toBe(scene);
    const discarded = scene.children.find(
      (child) => child.userData.action?.index === 0,
    ) as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
    expect(discarded.material.opacity).toBe(0.16);
    expect(discarded.userData.active).toBe(false);
    expect(discarded.scale.y).toBe(0.18); // reduced motion reaches the final state synchronously
    view.unmount();
    expect(gpu.dispose).toHaveBeenCalledTimes(1);
  });
  it("releases owned GPU resources and survives context loss", () => {
    const geometry = vi.spyOn(THREE.BufferGeometry.prototype, "dispose");
    const material = vi.spyOn(THREE.Material.prototype, "dispose");
    const texture = vi.spyOn(THREE.Texture.prototype, "dispose");
    const view = render(
      <ThreeLabScene state={createLab("search")} onAction={() => {}} />,
    );
    fireEvent(
      view.container.querySelector("canvas")!,
      new Event("webglcontextlost", { cancelable: true }),
    );
    expect(screen.getByText(/3D is unavailable/)).toBeInTheDocument();
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(geometry).toHaveBeenCalledTimes(8);
    expect(material).toHaveBeenCalledTimes(15);
    expect(texture).toHaveBeenCalledTimes(7);
    expect(gpu.dispose).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(gpu.dispose).toHaveBeenCalledTimes(1);
  });
  it("keeps a clear fallback when the renderer cannot initialize", () => {
    gpu.fail = true;
    render(<ThreeLabScene state={createLab("water")} onAction={() => {}} />);
    expect(
      screen.getByText(/All game actions work with the controls below/),
    ).toBeInTheDocument();
  });
});
