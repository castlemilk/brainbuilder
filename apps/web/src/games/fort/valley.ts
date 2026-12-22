import {
  BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial, PlaneGeometry,
  ShaderMaterial, UniformsLib, UniformsUtils, type Scene,
} from "three";

type Point = { x: number; z: number };
type XYZ = [number, number, number];
const tau = Math.PI * 2;
const tint = (hex: number, brightness = 1) => new Color(hex).multiplyScalar(brightness);

// Bake the hand-coloured facets into a single static draw per shadow role.
class Facets {
  positions: number[] = [];
  colors: number[] = [];

  triangle(a: XYZ, b: XYZ, c: XYZ, ca: Color, cb = ca, cc = ca) {
    this.positions.push(...a, ...b, ...c);
    this.colors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  }

  add(scene: Scene, name: string, cast: boolean) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return geometry;
  }
}

function ocean(scene: Scene) {
  const time = { value: 0 }, dusk = { value: 0 };
  const uniforms = { ...UniformsUtils.clone(UniformsLib.fog), time, dusk };
  const sea = new Mesh(new PlaneGeometry(240, 240), new ShaderMaterial({
    fog: true, uniforms,
    vertexShader: `
      #include <fog_pars_vertex>
      varying vec2 shore;
      void main() {
        shore = (modelMatrix * vec4(position, 1.)).xz;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec2 shore;
      uniform float time;
      uniform float dusk;
      void main() {
        vec2 p = shore;
        float t = time*.72;
        float swell = sin(1.23*p.x + sin(p.y * 2.1 + t)) * cos(.94*p.y - t);
        float ripples = sin(14.*p.y + 2.3*swell + t + sin(3.*p.x+t));
        vec2 d = abs(p) / vec2(10.6, 5.8);
        float coast = pow(pow(d.x, 5.) + pow(d.y, 5.), .2) - 1.;
        float nearLand = 1. - smoothstep(.0, .66, coast+.05*swell);
        vec3 deep = vec3(.012,.235,.34);
        vec3 water = mix(deep, vec3(.066,.66,.59), nearLand);
        vec3 twilight = mix(vec3(.085,.065,.22), vec3(.09,.35,.49), nearLand);
        float sunset = smoothstep(.37, .98, abs(swell+.07*ripples)) * smoothstep(-4., 18.,p.x-p.y);
        water = mix(water, twilight + sunset * vec3(.46,.17,.08), dusk);
        water += vec3(.013,.038,.043) * (swell + .26*ripples);
        float glint = smoothstep(.93,.996,ripples) * smoothstep(.54,.84,swell);
        float crest = coast * 34. - t * 1.5 + sin(p.x*2.8 + t + swell) + swell*1.8;
        float foam = smoothstep(.82,.99,cos(crest)) * (1.-smoothstep(.04,.28,coast));
        gl_FragColor = vec4(water + vec3(.78,.99,.95) * (.65*glint + .46*foam), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
  sea.name = "Tidal shallows";
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -.9;
  scene.add(sea);
  return (seconds: number, evening: number) => { time.value = seconds; dusk.value = evening; };
}

function layTrail(ground: Facets, path: readonly Point[]) {
  const bands = [
    [-.75, .002, 0x90ac4c], [-.69, .01, 0x97733b], [-.62, .019, 0xd89a52],
    [-.42, .022, 0xebb364], [0, .024, 0xf9cb84], [.42, .022, 0xeebd75],
    [.62, .019, 0xdda051], [.69, .01, 0x9c753d], [.75, .002, 0x90ac4c],
  ];
  let previous: { point: XYZ; color: Color }[] | undefined;
  for (let i = 0; i < path.length; i++) {
    const { x, z } = path[i];
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
    const length = Math.hypot(b.z - a.z, b.x - a.x) || 1;
    const row = bands.map(([offset, height, hex]) => {
      const r = offset * (1 + .045 * Math.sin(x * 5 + z * 6) + .02 * Math.sin(z * 17));
      const point: XYZ = [x - (b.z - a.z) * r / length, height, z + (b.x - a.x) * r / length];
      return { point, color: tint(hex, 1 + .055 * Math.sin(2 * x + 3 * z)) };
    });
    if (previous) {
      for (let j = 1; j < row.length; j++) {
        const a = previous[j - 1], b = previous[j], c = row[j], d = row[j - 1];
        ground.triangle(a.point, b.point, c.point, a.color, b.color, c.color);
        ground.triangle(a.point, c.point, d.point, a.color, c.color, d.color);
      }
    }
    previous = row;
  }
}

// Leave the arrival seal in the meadow whenever the camera looks through
// the arch. Its outer stones, brass trim and star share the terrain batch.
function arrivalSeal(ground: Facets, centre: Point) {
  function point(index: number, radius: number, y: number): XYZ {
    const a = tau * index / 24;
    return [centre.x + radius * Math.cos(a), y, centre.z + radius * Math.sin(a)];
  }
  for (let i = 0; i < 24; i++) {
    const band = (outer: number, inner: number, bottom: number, top: number, paint: Color) => {
      const a = point(i, outer, bottom), b = point(i + 1, outer, bottom);
      const c = point(i + 1, inner, top), d = point(i, inner, top);
      ground.triangle(a, d, b, paint);
      ground.triangle(d, c, b, paint);
    };
    band(.99, .94, 0, .047, tint(0x503958));
    band(.94, .77, .047, .048, tint(i % 2 ? 0xa88887 : 0xc39c86));
    band(.77, .725, .048, .049, tint(0xffd173));
    band(.725, .54, .049, .05, tint(0x68437c));
    band(.54, .51, .05, .051, tint(0xc095ff));
    band(.51, .12, .051, .052, tint(0x975ce0));
    const star = (j: number) => point(j, j % 3 === 0 ? .47 : .19, .054);
    ground.triangle(point(0, 0, .056), star(i + 1), star(i), tint(0xfffbd7), tint(0xf4c8ff), tint(0xffd097));
    if (i % 2 === 0) ground.triangle(point(i, .7, .053), point(i - .37, .57, .053), point(i + .37, .57, .053), tint(0xffdc83));
  }
}

const edge = (x: number, z: number) => (Math.abs(x / 10.6) ** 5 + Math.abs(z / 5.8) ** 5) ** .2;

export function createValley(scene: Scene, path: readonly Point[], sites: readonly Point[]) {
  const ground = new Facets(), props = new Facets();
  // Keep the scenery stable across rounds, restarts and graphics-context recovery.
  let seed = 10831;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const pick = (colors: number[]) => colors[Math.floor(rand() * colors.length)];
  const clear = (x: number, z: number, radius: number) =>
    Math.hypot(x - 8, z + 2) > 2.25 && Math.hypot(x + 9, z - 2) > 1.25
    && Math.hypot(x + 7.4, z + 3.61) > 1.12
    && sites.every(p => (x - p.x) ** 2 + (z - p.z) ** 2 > radius ** 2)
    && path.every(p => (x - p.x) ** 2 + (z - p.z) ** 2 > radius ** 2);

  // Bend a tessellated meadow into a rounded, asymmetric shoreline, then
  // extrude its exact outer rim so no seams open between turf and cliffs.
  const nx = 52, nz = 30;
  const grid = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => {
    const x = i / nx * 2 - 1, z = j / nz * 2 - 1;
    const r = Math.max(Math.abs(x), Math.abs(z));
    const scale = r / (edge(x * 10.6, z * 5.8) || 1);
    const tide = 1 + r ** 6 * (.019 * Math.sin(13 * x + z) + .015 * Math.sin(z * 17) + .019 * rand());
    const u = x * 10.6 * scale * tide + (rand() - .5) * .17;
    const v = z * 5.8 * scale * tide + (rand() - .5) * .17;
    const point: XYZ = [u, 0, v];
    const patch = .51 + .22 * Math.sin(.82 * u + .52 * v) + .19 * Math.cos(1.46 * v - .9 * u) + .12 * rand();
    const color = tint(0x78aa4d).lerp(tint(0xb9d95d), patch).multiplyScalar(1 - .16 * r ** 6);
    return { point, color };
  }));
  const rim = [
    ...grid[0].slice(0, -1), ...grid.slice(0, -1).map(row => row[nx]),
    ...grid[nz].slice(1).reverse(), ...grid.slice(1).reverse().map(row => row[0]),
  ].map(p => p.point);
  let upper = rim;
  for (const [y, outward, color] of [
    [-.12, .09, 0x79ae43], [-.22, .08, 0x527635], [-.35, .04, 0xae8651],
    [-.74, .2, 0x96775e], [-1.1, .36, 0x605653],
  ]) {
    const lower: XYZ[] = rim.map(([x, , z]) => {
      const s = (outward + rand() * .09) / Math.hypot(x, z);
      return [x + s * x, y * (.85 + rand() * .27), z + s * z];
    });
    lower.forEach((p, i) => {
      const k = (i + 1) % lower.length;
      const c = tint(color, .76 + rand() * .45);
      ground.triangle(p, upper[i], upper[k], c);
      ground.triangle(p, upper[k], lower[k], c.clone().multiplyScalar(.92));
    });
    upper = lower;
  }
  layTrail(ground, path);
  arrivalSeal(ground, path[0]);

  // Faceted profiles can flare, lean, overhang and carry a scalloped skirt.
  function profile(x: number, z: number, rings: [number, number, number][], sides = 7, depth = 1, scallop = 0) {
    const phase = rand() * tau;
    const spokes = Array.from({ length: sides }, (_, i) => {
      const a = phase + i * tau / sides;
      const r = .87 + rand() * .22;
      return [Math.cos(a) * r, Math.sin(a) * r * depth];
    });
    let prev: XYZ[] | undefined;
    for (const [height, radius, hex] of rings) {
      const ring: XYZ[] = spokes.map(([u, v], i) => [x + u * radius, height - (i % 2) * radius * scallop, z + v * radius]);
      if (prev) for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides;
        const c = tint(hex, .84 + rand() * .28);
        props.triangle(prev[i], ring[i], prev[k], c);
        if (radius) props.triangle(prev[k], ring[i], ring[k], c);
      }
      prev = ring;
    }
  }

  function rock(x: number, y: number, z: number, radius: number, hex: number) {
    const h = radius * (.6 + rand() * .6);
    profile(x, z, [[y - .2 * h, radius, hex], [y + h * .53, radius * .94, hex],
      [y + h, radius * .48, hex], [y + h * 1.07, 0, hex]], 6, .68 + rand() * .43);
  }

  const pines: (Point & { start: number; end: number; low: boolean })[] = [];
  function pine(x: number, z: number, h: number) {
    const start = props.positions.length / 3;
    const green = pick([0x26755a, 0x377c48, 0x21644c, 0x317654]);
    profile(x, z, [[0, h * .07, 0x603b25], [h * .54, h * .04, 0x784a2c]], 6);
    for (let i = 0; i < 3; i++) {
      const r = h * (.255 - i * .043), base = h * (.19 + i * .21);
      profile(x, z, [[base - .06 * h, r * .25, green], [base, r, 0x194c3f],
        [base + .14 * h, r * .61, green], [base + .39 * h, 0, i === 2 ? 0x78a744 : green]], 10, 1, .23);
    }
    pines.push({ x, z, start, end: props.positions.length / 3, low: false });
  }

  const skerries = [[-13, -4], [-8, -10], [5, -9.7], [13, -7], [15, 4], [7, 9.5], [-7, 10], [-14, 6]];
  for (const [x, z] of skerries) {
    for (let i = 0; i < 7; i++) {
      rock(x + rand() * 2 - 1, -.97, z + rand() * 1.4 - .7, .25 + i * .14, pick([0x726f65, 0x827c70, 0x99947e]));
    }
  }
  for (const [x, , z] of rim) {
    if (rand() < .28) rock(x * 1.04, -.99, z * 1.08, .23 + rand() * .56, pick([0x92735e, 0x807368, 0xb69a75]));
  }
  const forest: Point[] = [];
  for (let i = 0; i < 310; i++) {
    const x = rand() * 20.6 - 10.3, z = rand() * 11.2 - 5.6;
    const r = edge(x, z);
    if (r < .72 || r > .97 || !clear(x, z, z > 0 ? 1.72 : 1.38)) continue;
    if (forest.some(p => Math.hypot(p.x - x, p.z - z) < .78)) continue;
    forest.push({ x, z });
    const h = (.96 + rand() * 1.27) * (z > 0 ? .75 : 1);
    if (rand() > .23) pine(x, z, h);
    else rock(x, 0, z, .32 + rand() * .3, 0x998974);
    for (let j = 0; j < 3; j++) {
      rock(x + rand() * .75 - .38, 0, z + rand() * .66 - .33, .13 + rand() * .23, pick([0x528945, 0x6ca742, 0x879c36]));
    }
  }

  // Bake soft canopy contact even when a phone has real-time shadows off.
  for (const row of grid) for (const { point: [x, , z], color } of row) {
    let d2 = 1;
    for (const tree of forest) d2 = Math.min(d2, (tree.x - x) ** 2 + (tree.z - z) ** 2);
    color.lerp(tint(0x24523b), .76 * (1 - d2) ** 2);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = grid[j][i], b = grid[j + 1][i], c = grid[j + 1][i + 1], d = grid[j][i + 1];
    ground.triangle(a.point, b.point, c.point, a.color, b.color, c.color);
    ground.triangle(a.point, c.point, d.point, a.color, c.color, d.color);
  }

  // Short, weathered split rails follow the outer edges of the bends.
  for (const [x, z, angle] of [[-7.8, -1.9, -.21], [-3.25, -4.87, -.1], [5.2, 3.05, .34], [-8.1, 4.15, .08]]) {
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const railPoint = (s: number, h: number, inset: number): XYZ =>
      [x + dx * s - dz * inset, h, z + dz * s + dx * inset];
    for (let post = 0; post < 4; post++) {
      const [u, , v] = railPoint(post * .59, 0, 0);
      if (!clear(u, v, 1.2)) continue;
      profile(u, v, [[0, .094, 0x70462c], [.41 + rand() * .05, .08, 0x935730], [.47, 0, 0xdeb576]], 5);
      if (!post) continue;
      const [a, , b] = railPoint((post - 1) * .59, 0, 0);
      if (!clear(a, b, 1.2)) continue;
      for (const y of [.13, .29]) {
        const s = (post - 1) * .59;
        const h = y + rand() * .05 - .025;
        const start = railPoint(s, y, .06), end = railPoint(s + .59, h, .06);
        const top = railPoint(s, y + .075, .06), far = railPoint(s + .59, h + .075, .06);
        const rear = railPoint(s, y + .075, -.04), back = railPoint(s + .59, h + .075, -.04);
        props.triangle(start, end, top, tint(0xa06737));
        props.triangle(top, end, far, tint(0xa06737));
        props.triangle(rear, top, far, tint(0xe5b065));
        props.triangle(rear, far, back, tint(0xe5b065));
        props.triangle(rear, back, railPoint(s, y, -.04), tint(0x784a2d));
        props.triangle(railPoint(s, y, -.04), back, railPoint(s + .59, h, -.04), tint(0x784a2d));
      }
    }
  }

  // Tiny paired leaves, sunlit daisies and red toadstools break up the turf.
  for (let i = 0; i < 640; i++) {
    const x = rand() * 20.5 - 10.25, z = rand() * 11 - 5.5;
    if (edge(x, z) > .96 || !clear(x, z, 1.2)) continue;
    const leaf = tint(pick([0x619136, 0x739835, 0x7d9d3e, 0x759d36]));
    for (let k = -1; k <= 1; k++) {
      const h = .06 + rand() * .14;
      ground.triangle([x - .047, .003, z], [x + .047, .003, z], [x + k * .12, h, z - .04], leaf, leaf, tint(0xbfd95a));
    }
    if (i % 12 === 0) {
      for (let j = 0; j < 3; j++) {
        rock(x + rand() * .27, .055, z + rand() * .22, .064, j === 1 ? 0xffc12a : 0xfffce3);
      }
    } else if (i % 26 === 0) {
      profile(x, z, [[0, .045, 0xffeed0], [.16, .036, 0xffeed0], [.13, .13, 0xe8ba83],
        [.195, .09, 0xd84025], [.23, 0, 0xff6532]]);
    }
  }
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1], q = path[i];
    const len = Math.hypot(q.x - p.x, q.z - p.z);
    if (!len) continue;
    for (let d = rand() * .12; d < len; d += .12) {
      const side = (rand() < .5 ? -1 : 1) * (rand() < .7 ? .47 + rand() * .16 : rand() * .42);
      const x = p.x + ((q.x - p.x) * d - (q.z - p.z) * side) / len;
      const z = p.z + ((q.z - p.z) * d + (q.x - p.x) * side) / len;
      const r = .018 + rand() * .078;
      profile(x, z, [[.015, r, 0xaf7744], [.034, .81 * r, 0xc68c50],
        [.039, 0, pick([0xe3a65b, 0xf5d289, 0xd49b5a])]], 5, .63);
    }
  }
  ground.add(scene, "Meadow and amber trail", false);
  const forestMesh = props.add(scene, "Clifftop forest", true);
  const positions = forestMesh.getAttribute("position") as Float32BufferAttribute;
  const original = positions.array.slice();
  const sea = ocean(scene);
  // Lower only intervening pines into their shrubs. Keep one draw call for
  // the whole forest and restore the original vertices when the eye moves.
  function frame(seconds: number, dusk: number, obscures?: (point: Point, radius: number) => boolean) {
    sea(seconds, dusk);
    for (const tree of pines) {
      const low = !!obscures?.(tree, 1.36);
      if (tree.low === low) continue;
      tree.low = low;
      for (let i = tree.start; i < tree.end; i++) positions.setY(i, original[3 * i + 1] * (low ? .09 : 1));
      positions.addUpdateRange(tree.start * 3, (tree.end - tree.start) * 3);
      positions.needsUpdate = true;
    }
  }
  return frame;
}
