import { MathUtils, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from "three";

export type ViewControl = "left" | "right" | "home" | "in" | "out";
type Board = {
  width: number; depth: number; focusHeight: number;
  /** Room above the playing surface for raised objects and their text. */
  headroom: number;
  layout: (width: number, height: number) => { top: number; bottom: number; yaw: number; pitch: number };
};

/** Perspective orbit for a board centred at the origin. Keep the interactive
 * ground under the pointer when zooming. HUD insets stay in CSS pixels. */
export function boardCamera(board: Board, onView: (distance: number) => void) {
  const camera = new PerspectiveCamera(32, 1, .2, 150);
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const ray = new Raycaster();
  const focus = new Vector3(0, board.focusHeight, 0);
  let zoom = 1, yaw = 0, tilt = 0, angle = 0, width = 1, height = 1;

  function frame() {
    const layout = board.layout(width, height);
    angle = layout.yaw + yaw;
    const pitch = MathUtils.clamp(layout.pitch + tilt, .42, 1.42);
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const viewport = Math.max(height * .42, height - layout.top - layout.bottom);
    const span = Math.max(
      (board.width * Math.abs(cos) + board.depth * Math.abs(sin)) / (width / height * .94),
      ((board.width * .84 * Math.abs(sin) + board.depth * .92 * Math.abs(cos)) * Math.sin(pitch)
        + board.headroom) * height / viewport
    );
    const distance = .5 * span / Math.tan(camera.fov * Math.PI / 360) / zoom;
    camera.far = distance + 120;
    camera.position.set(sin * Math.cos(pitch), Math.sin(pitch), cos * Math.cos(pitch))
      .multiplyScalar(distance).add(focus);
    camera.lookAt(focus);
    camera.setViewOffset(width, height, 0, (layout.bottom - layout.top) * .5, width, height);
    camera.updateMatrixWorld();
    onView(distance);
  }

  function zoomBy(scale: number, x?: number, y?: number) {
    const next = MathUtils.clamp(zoom * scale, .78, 3.4);
    if (next <= 1) focus.set(0, board.focusHeight, 0);
    else if (x !== undefined && y !== undefined) {
      ray.setFromCamera(new Vector2(2 * x / width - 1, 1 - 2 * y / height), camera);
      const anchor = ray.ray.intersectPlane(ground, new Vector3());
      if (anchor) {
        // Move the focus on its own horizontal plane. A displacement measured
        // at ground level would overshoot it as perspective gets stronger.
        anchor.lerp(camera.position, board.focusHeight / camera.position.y);
        const weight = 1 - zoom / next;
        focus.x += (anchor.x - focus.x) * weight;
        focus.z += (anchor.z - focus.z) * weight;
      }
    }
    zoom = next;
    // Ease the centre back inside the playable area as the camera pulls out.
    const bound = Math.max(0, Math.min(.5, (zoom - 1) * .7));
    focus.x = MathUtils.clamp(focus.x, -board.width * bound, board.width * bound);
    focus.z = MathUtils.clamp(focus.z, -board.depth * bound, board.depth * bound);
    frame();
  }

  function aim(control: ViewControl) {
    if (control === "in" || control === "out") return zoomBy(control === "in" ? 1.2 : 1/1.2);
    if (control === "home") {
      yaw = tilt = 0;
      zoom = 1;
      focus.set(0, board.focusHeight, 0);
    } else yaw += control === "left" ? -.32 : .32;
    frame();
  }
  return {
    camera, aim, zoomBy,
    get angle() { return angle; },
    resize(w: number, h: number) { width = Math.max(1, w); height = Math.max(1, h); frame(); },
    orbit(dx: number, dy: number) {
      yaw -= dx * .008;
      tilt = MathUtils.clamp(tilt + dy * .005, -.55, .63);
      frame();
    },
  };
}
