import { CircleGeometry, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { Paint, Toolbox } from "../../bench/materials";
import type { Stage } from "../../bench/stage";
import { lerp, linear } from "../../bench/stage";

export const v = (x: number, y: number, z = 0) => new Vector3(x, y, z);
export const plastic = (color: string, more: ConstructorParameters<typeof MeshPhysicalMaterial>[0] = {}) => new MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.25, ...more });
export const water = () => new MeshPhysicalMaterial({ color: "#8fd0ff", roughness: 0.08, transparent: true, opacity: 0.62, depthWrite: false });

/** The apprentice, in plastic. It faces the camera. */
export function makePip(t: Toolbox) {
  const group = new Group(), body = new Group();
  group.add(body);
  t.mesh(t.rod(0.42, 0.22, 0.5), t.paints.go, body, [0, 0.12, 0]);
  t.mesh(t.slab(1.6, 1.16, 1.15, 0.38), t.paints.white, body, [0, 0.84, 0]);
  t.mesh(t.slab(1.22, 0.2, 0.95, 0.09), t.paints.flow, body, [0, 1.48, 0]);
  for (const side of [-1, 1]) t.mesh(t.slab(0.22, 0.44, 0.42, 0.1), t.paints.flow, body, [side * 0.88, 0.84, 0]);
  const dome = t.mesh(new SphereGeometry(0.5, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), t.glass, body, [0, 1.57, 0]);
  dome.renderOrder = 3;
  const marbles: [Paint, number, number, number][] = [["go", -0.25, 1.7, 0.1], ["flow", 0.02, 1.7, 0.22], ["field", 0.27, 1.7, 0.04], ["white", -0.08, 1.71, -0.2], ["go", 0.12, 1.9, 0], ["white", -0.12, 1.9, 0.06]];
  for (const [paint, x, y, z] of marbles) t.ball(paint, 0.135, body, [x, y, z]);
  t.mesh(new TorusGeometry(0.4, 0.09, 14, 40), t.paints.go, body, [0, 0.86, 0.6]);
  t.mesh(new CircleGeometry(0.38, 36), t.paints.ink, body, [0, 0.86, 0.61]);
  const eye = new Group();
  eye.position.set(0, 0.86, 0.63);
  body.add(eye);
  t.mesh(new CircleGeometry(0.22, 32), plastic("#8fa2ff"), eye);
  t.mesh(new CircleGeometry(0.11, 28), t.paints.ink, eye, [0, 0, 0.01]);
  t.mesh(new CircleGeometry(0.05, 20), t.paints.white, eye, [0.08, 0.08, 0.02]);
  let clock = 0, stepping = 0;
  return {
    group, body, eye,
    /** `speed` 0 is standing still. */
    tick(seconds: number, speed: number, still: boolean) {
      clock += seconds;
      stepping = lerp(stepping, speed, Math.min(1, seconds * 9));
      if (still) { body.position.y = 0; body.rotation.z = 0; return; }
      const beat = clock * 11;
      body.position.y = Math.abs(Math.sin(beat)) * 0.2 * stepping + Math.sin(clock * 2.2) * 0.02 + 0.02;
      body.rotation.z = Math.sin(beat) * 0.1 * stepping;
      eye.scale.y = clock % 3.7 > 3.58 ? 0.12 : 1;
    },
    async jump(stage: Stage, times = 2) { const from = group.position.y; for (let i = 0; i < times; i++) await stage.tween(0.36, (k) => { group.position.y = from + Math.sin(k * Math.PI) * 0.75; }, linear); group.position.y = from; },
    async shrug(stage: Stage) { await stage.tween(0.7, (k) => { eye.position.x = Math.sin(k * Math.PI * 4) * 0.12; }, linear); eye.position.x = 0; },
  };
}
export type Pip = ReturnType<typeof makePip>;

/** Marbles all over the bench, for when something's worth it. Nothing's counted. */
export function makeParty(t: Toolbox, stage: Stage) {
  const paints: Paint[] = ["go", "flow", "white", "ink", "field"], balls: { mesh: Mesh; speed: Vector3; age: number }[] = [];
  return {
    burst(at = v(0, 5, 0), count = 34) {
      if (stage.reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2, push = 1.5 + Math.random() * 4;
        balls.push({ mesh: t.ball(paints[i % 5], 0.12 + Math.random() * 0.14, stage.scene, [at.x, at.y, at.z]), speed: v(Math.cos(angle) * push, 3 + Math.random() * 6, Math.sin(angle) * push), age: Math.random() * 0.5 });
      }
    },
    tick(seconds: number) {
      for (const ball of [...balls]) {
        const { mesh, speed } = ball, r = mesh.userData.r ??= mesh.scale.x;
        ball.age += seconds;
        speed.y -= 17 * seconds;
        mesh.position.addScaledVector(speed, seconds);
        if (mesh.position.y < r && speed.y < 0) { mesh.position.y = r; speed.y *= -0.58; speed.x *= 0.86; speed.z *= 0.86; }
        if (ball.age > 2.6) mesh.scale.setScalar(Math.max(0.001, r * (1 - (ball.age - 2.6) / 0.5)));
        if (ball.age > 3.1) { stage.scene.remove(mesh); balls.splice(balls.indexOf(ball), 1); }
      }
    },
  };
}
