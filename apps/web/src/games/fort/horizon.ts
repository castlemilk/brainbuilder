import {
  BackSide, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial,
  AdditiveBlending, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, SphereGeometry, type Scene,
} from "three";

type XYZ = [number, number, number];
type Twilight = { value: number };
const tau = 2 * Math.PI;
const { sin, cos } = Math;

// One vertex-painted batch per layer, with no textures to stream or keep alive.
class Paint {
  points: number[] = [];
  colors: number[] = [];

  face(a: XYZ, b: XYZ, c: XYZ, paint: Color, second = paint, third = paint) {
    this.points.push(...a, ...b, ...c);
    this.colors.push(paint.r, paint.g, paint.b, second.r, second.g, second.b, third.r, third.g, third.b);
  }

  bake() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(this.points, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    return geometry;
  }
}

function sky(scene: Scene, dusk: Twilight) {
  const dome = new Mesh(new SphereGeometry(1, 24, 12), new ShaderMaterial({
    uniforms: { dusk }, side: BackSide, depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * ray, 1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform float dusk;
      void main() {
        vec3 dir = normalize(ray);
        float rise = smoothstep(-.045, .42, dir.y);
        float high = smoothstep(.23, .94, dir.y);
        vec3 morning = mix(vec3(1., .86, .56), vec3(.11, .60, .98), rise);
        morning = mix(morning, vec3(.04, .21, .69), high);
        vec3 evening = mix(vec3(1., .43, .20), vec3(.31, .17, .46), rise);
        evening = mix(evening, vec3(.034, .042, .15), high);
        vec3 sky = mix(morning, evening, dusk);
        vec3 sun = normalize(vec3(.90, mix(.212,.112,dusk), -.43));
        float edge = length(dir - sun);
        float disc = 1. - smoothstep(.044, .047, edge);
        vec3 gold = mix(vec3(1., .90, .65), vec3(1., .54, .19), dusk);
        sky += gold * (exp(-edge*5.)*.4 + exp(-edge*18.)*.85);
        sky = mix(sky, vec3(1., .99, .83), disc);
        gl_FragColor = vec4(sky, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.name = "Apricot sky";
  dome.frustumCulled = false;
  dome.renderOrder = 101;
  scene.add(dome);
}

function clouds(scene: Scene, dusk: Twilight, random: () => number) {
  const bank = new Paint();
  // The broad flat bases and rounded, sun-facing crowns share a light gradient.
  for (let i = 0; i < 14; i++) {
    const angle = (i + .14 * random()) * tau / 14;
    const depth = 61 + random() * 10;
    const altitude = i === 13 ? 23 : 6 + random() * 9;
    const size = 2.8 + 2.2 * random();
    for (let j = -2; j <= 2; j++) {
      const radius = size * (1.08 - .29 * Math.abs(j)) * (.8 + random() * .42);
      const x = cos(angle) * depth - sin(angle) * j * size;
      const z = sin(angle) * depth + cos(angle) * j * size;
      const y = altitude + radius * .41;
      const rows = Array.from({ length: 6 }, (_, k) => {
        const v = (k / 5 - .5) * Math.PI;
        return Array.from({ length: 9 }, (_, n) => {
          const u = n * tau / 9;
          const dx = cos(v) * cos(u), dz = cos(v) * sin(u);
          const point: XYZ = [x + 1.52 * radius * dx, y + radius * sin(v), z + 1.45 * radius * dz];
          const light = Math.min(1, Math.max(0, .66 + sin(v) * .62 + dx * .18 - dz * .11));
          return { point, color: new Color(0xa4c9e4).lerp(new Color(0xfff6da), light) };
        });
      });
      for (let k = 0; k < 5; k++) for (let n = 0; n < 9; n++) {
        const m = (n + 1) % 9;
        const a = rows[k][n], b = rows[k + 1][n], c = rows[k + 1][m], d = rows[k][m];
        if (k !== 4) bank.face(a.point, b.point, c.point, a.color, b.color, c.color);
        if (k !== 0) bank.face(a.point, c.point, d.point, a.color, c.color, d.color);
      }
    }
  }

  // Remove the translation from the view. Preserve a narrow range of depth
  // behind the mountains for mutual occlusion between the cloud lobes.
  const clouds = new Mesh(bank.bake(), new ShaderMaterial({
    vertexColors: true, uniforms: { dusk },
    vertexShader: `
      varying vec3 paint;
      void main() {
        paint = color;
        vec3 ray = mat3(modelMatrix) * position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * ray, 1.);
        clip.z = clip.w * (1. - .007 / length(ray));
        gl_Position = clip;
      }`,
    fragmentShader: `
      varying vec3 paint;
      uniform float dusk;
      void main() {
        vec3 sunset = mix(vec3(.28,.17,.38), vec3(1.,.64,.35), smoothstep(.36,1.,paint.r));
        gl_FragColor = vec4(mix(paint, sunset, dusk), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  clouds.name = "Trade wind clouds";
  clouds.frustumCulled = false;
  clouds.renderOrder = 100;
  scene.add(clouds);
  return clouds;
}

function islands(scene: Scene, random: () => number) {
  const hills = new Paint();
  function pine(x: number, y: number, z: number, height: number) {
    for (let layer = 0; layer < 2; layer++) {
      const r = height * (.31 - .10 * layer);
      const tip: XYZ = [x, y + height * (.70 + layer * .3), z];
      const base = (a: number): XYZ => [x + r * cos(a), y + height * (.46 * layer - .12), z + r * sin(a)];
      const color = new Color(layer ? 0x468476 : 0x27605e).multiplyScalar(.76 + random() * .44);
      for (let k = 0; k < 5; k++) hills.face(base(k * tau / 5), tip, base((k + 1) * tau / 5), color);
    }
  }

  // The nearer islands have sheer basalt faces with flat grassy shelves.
  // Beyond those, the rocky spines rise above the mist in uneven groups.
  function crag(x: number, z: number, radius: number, height: number, distant: boolean, wooded: boolean) {
    const n = wooded ? 12 : 8;
    const stretch = .69 + .49 * random(), lean = random() * .48 - .24;
    const spokes = Array.from({ length: n }, (_, j) => {
      const a = tau * j / n, r = radius * (.83 + random() * .26);
      return { dx: r * cos(a), dz: r * stretch * sin(a), rise: .82 + random() * .18 };
    });
    const profile = distant
      ? [[1, 0, 0x567598], [.81, .33, 0x5e809a], [.43, .77, 0x7695ac], [.12, 1, 0x9eb5bd]]
      : [[1, 0, 0x49606b], [.89, .19, 0x677178], [.76, .76, 0x8e887a], [.73, .86, 0x98ad66], [.58, 1, 0x83ab53]];
    let lower: XYZ[] | undefined;
    for (const [width, elevation, hex] of profile) {
      const ring: XYZ[] = spokes.map(({ dx, dz, rise }) => [
        x + dx * width + radius * lean * elevation,
        -1.12 + height * elevation * rise,
        z + dz * width,
      ]);
      if (lower) for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const color = new Color(hex).multiplyScalar(.82 + .32 * random());
        hills.face(lower[i], ring[i], lower[j], color);
        hills.face(lower[j], ring[i], ring[j], color.clone().multiplyScalar(.95));
      }
      lower = ring;
    }
    const summit: XYZ = [x + radius * lean, height - 1.12, z];
    const crown = new Color(distant ? 0xc0cdd4 : 0x88b65c);
    const rim = lower!;
    rim.forEach((point, i) => {
      hills.face(point, summit, rim[(i + 1) % n], crown);
      if (wooded && random() < .74) {
        pine(point[0] * .78 + summit[0] * .22, point[1] - .06, point[2] * .78 + summit[2] * .22,
          (.68 + random() * 1.06) * radius / 3);
      }
    });
  }

  for (let i = 0; i < 15; i++) {
    const a = tau * (i + .23 * random()) / 15;
    const r = 36 + random() * 10;
    for (let j = -1; j <= 1; j++) {
      const b = a + j * .128;
      crag(cos(b) * r, sin(b) * r, 5 + random() * 3.4, (j ? 3 : 6) + random() * 4, true, false);
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = tau * (i + .31 * random()) / 10;
    const r = 23 + 5 * random(), h = 2.3 + random() * 1.82;
    crag(cos(a) * r, sin(a) * r, 3.15 + random() * 1.61, h, false, true);
    for (const side of [-1, 1]) {
      const b = a + side * .147;
      crag(cos(b) * r, sin(b) * r, 1.32 + random(), h * (.32 + random() * .34), false, false);
    }
  }
  const geometry = hills.bake();
  geometry.computeVertexNormals();
  const islands = new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true }));
  islands.name = "Basalt headlands";
  scene.add(islands);
}

// Local +X is the beak. Articulate both swept wings around the shoulders
// in one draw and taper away when the trail camera passes very close.
function gull(scene: Scene, dusk: Twilight) {
  const bird = new Paint();
  const white = new Color(0xfff8df), shade = new Color(0xb5d1e3);
  const charcoal = new Color(0x28415d), amber = new Color(0xffa925);
  for (const side of [-1, 1]) {
    const cheek: XYZ = [.155, .015, .065 * side];
    const tail: XYZ = [-.29, .02, .084 * side];
    const chest: XYZ = [-.015, -.06, 0], crown: XYZ = [.115, .081, 0];
    const root: XYZ = [-.065, .042, 0];
    bird.face(cheek, crown, root, white);
    bird.face(cheek, root, chest, shade);
    bird.face(root, chest, tail, white);
    bird.face(root, tail, [-.245, .024, 0], shade);
    bird.face(cheek, crown, [.261, .013, 0], white);
    bird.face(cheek, chest, [.261, .013, 0], shade);
    bird.face([.213, .025, side * .033], [.323, .015, 0], [.189, -.014, 0], amber);
    const bend: XYZ = [.072, .064, .30 * side], back: XYZ = [-.099, .031, .29 * side];
    const far: XYZ = [-.048, .036, .496 * side], feather: XYZ = [-.149, .016, .471 * side];
    bird.face([.091, .038, 0], bend, back, white);
    bird.face([.091, .038, 0], back, [-.135, .029, 0], white);
    bird.face(bend, far, feather, white, shade, shade);
    bird.face(bend, feather, back, white, shade, white);
    bird.face(far, [-.197, -.007, .646 * side], feather, charcoal);
  }
  const flap = { value: 0 };
  const mesh = new Mesh(bird.bake(), new ShaderMaterial({
    vertexColors: true, side: DoubleSide, uniforms: { dusk, flap },
    vertexShader: `
      varying vec3 paint;
      uniform float flap;
      void main() {
        paint = color;
        vec3 p = position;
        float span = max(0., abs(p.z)-.08);
        float a = flap*(.68+span*.44);
        p.z -= sign(p.z)*span*(1.-cos(a));
        p.y += span*sin(a);
        float proximity = distance(cameraPosition, modelMatrix[3].xyz);
        p *= smoothstep(2.,5.5,proximity);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 paint;
      uniform float dusk;
      void main() {
        gl_FragColor = vec4(paint * mix(vec3(1.),vec3(.96,.68,.65),dusk),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name = "Silver gull";
  mesh.rotation.order = "YXZ";
  scene.add(mesh);
  return { mesh, flap };
}

// One batch of softly lit insects over the field. Keep their world positions
// fixed across camera changes so they drift behind the trees and towers.
function fireflies(scene: Scene, dusk: Twilight, random: () => number) {
  const clock = { value: 0 };
  const motes = new InstancedMesh(new PlaneGeometry(.34, .34), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { clock, dusk },
    vertexShader: `
      varying vec2 local;
      varying float glow;
      uniform float clock;
      void main() {
        local = uv * 2. - 1.;
        vec3 p = instanceMatrix[3].xyz;
        float phase = p.z * 3.7 + p.x * .87;
        float t = clock + phase;
        p += vec3(.44 * sin(t), .18 * sin(t * 1.7), .32 * cos(t * .9));
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        glow = smoothstep(1.2, 3., -eye.z) * (.55 + .45 * cos(t * 2.3));
        eye.xy += position.xy * clamp(-eye.z / 10., .82, 1.85);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      varying vec2 local;
      varying float glow;
      uniform float dusk;
      void main() {
        float r = length(local);
        float power = 1. - smoothstep(.07, .2, r) + .38 * exp(-r * r * 6.);
        gl_FragColor = vec4(1.,.8,.25, glow * dusk * power);
        #include <colorspace_fragment>
      }`,
  }), 50);
  motes.name = "Meadow fireflies";
  const matrix = new Matrix4();
  for (let i = 0; i < motes.count; i++) {
    motes.setMatrixAt(i, matrix.makeTranslation(18 * random() - 9, .4 + 1.15 * random(), 9 * random() - 4.5));
  }
  scene.add(motes);
  return (t: number) => {
    motes.visible = dusk.value > .01;
    clock.value = t;
  };
}

export function createHorizon(scene: Scene) {
  let seed = 9471;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const dusk = { value: 0 };
  sky(scene, dusk);
  const banks = clouds(scene, dusk, random);
  islands(scene, random);
  const drift = fireflies(scene, dusk, random);
  const flock = Array.from({ length: 3 }, () => gull(scene, dusk));
  return (clock: number, twilight = 0) => {
    dusk.value = twilight;
    drift(clock);
    banks.rotation.y = .045 * sin(clock * .052);
    flock.forEach(({ mesh, flap }, i) => {
      const a = clock * .245 + .09 - i * .145;
      const rx = 11.83 + i * .44, rz = 7.52 + .44 * i;
      const h = 1.61 + .33 * sin(3 * a) + .19 * i;
      mesh.position.set(rx * cos(a), h, rz * sin(a));
      mesh.rotation.y = -Math.atan2(rz * cos(a), -rx * sin(a));
      mesh.rotation.x = .16 + .17 * sin(2 * a);
      mesh.rotation.z = .08 * cos(3 * a);
      flap.value = (.44 + .38 * sin(clock * 1.2 + i)) * sin(clock * 6.2 + i * 1.4);
    });
  };
}
