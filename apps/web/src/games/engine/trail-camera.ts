import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import type { ViewControl } from "./board-camera";

type Position = { x: number; z: number };
type Obstacle = Position & { height: number; radius: number };

/** A close orbit around a moving subject. Its heading stays under the player's
 * control, even on hairpin bends. Lift the eye over intervening scenery. */
export function trailCamera(startAngle = -.82) {
  const camera = new PerspectiveCamera(52, 1, .07, 150);
  const centre = new Vector3();
  const goal = new Vector3();
  let angle = startAngle, pitch = .175, scale = 1, lift = 0, start = true;

  function orbit(dx: number, dy: number) {
    angle -= dx * .007;
    pitch = MathUtils.clamp(pitch + dy * .0045, .055, 1.2);
  }
  function zoomBy(delta: number) {
    scale = MathUtils.clamp(scale * delta, .56, 1.8);
  }
  function aim(key: ViewControl) {
    if (key === "home") { start = true; angle = startAngle; pitch = .175; scale = 1; lift = 0; }
    else if (key === "left" || key === "right") orbit(key === "left" ? 55 : -55, 0);
    else zoomBy(key === "in" ? 1.2 : 1 / 1.2);
  }
  function resize(w: number, h: number) {
    const portrait = w < .95 * h;
    camera.fov = portrait ? 62 : 50;
    camera.setViewOffset(w, h, 0, Math.min(h * .08, portrait ? 50 : 30), w, h);
  }
  // A subject can emerge from inside a gate. Fade or hide that gate while
  // it's between the eye and the smoothed centre of the shot.
  function occludes(point: Position, radius: number) {
    const x = point.x - centre.x, z = point.z - centre.z;
    const dx = camera.position.x - centre.x, dz = camera.position.z - centre.z;
    const length = Math.hypot(dx, dz);
    const along = (x * dx + z * dz) / length;
    return along >= -.2 && along < length + radius && Math.abs(x * dz - z * dx) < radius * length;
  }
  function track(subject: Position, height: number, obstacles: Obstacle[], dt: number, snap: boolean) {
    goal.set(subject.x, height, subject.z);
    const instant = snap || start;
    start = false;
    // Different slimes can become the leader in sequential frames. Catch up
    // without spinning the scene or snapping between opposite ends of a bend.
    centre.lerp(goal, instant ? 1 : 1 - Math.exp(-dt * 9));
    const distance = (camera.aspect < .95 ? 6.65 : 5.1) / scale;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const run = Math.cos(pitch) * distance;
    const rise = Math.max(1.38 - centre.y, distance * Math.sin(pitch));
    let clearance = 0;
    for (const object of obstacles) {
      const dx = object.x - centre.x, dz = object.z - centre.z;
      const along = sin * dx + cos * dz;
      const across = Math.abs(dx * cos - dz * sin);
      if (along < .95 || along > run + object.radius || across > object.radius + .56) continue;
      const weight = 1 - MathUtils.smoothstep(across, object.radius - .1, object.radius + .56);
      const extra = (object.height + .25 - centre.y) * run / along - rise;
      clearance = Math.max(clearance, Math.min(4.6, extra) * weight);
    }
    lift = instant ? clearance : MathUtils.damp(lift, clearance, clearance > lift ? 12 : 5, dt);
    camera.position.set(centre.x + run * sin, centre.y + rise + lift, centre.z + run * cos);
    camera.lookAt(centre);
    camera.updateMatrixWorld();
  }
  return { camera, aim, resize, track, orbit, zoomBy, occludes, get angle() { return angle; } };
}
