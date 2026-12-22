import { carvedTower, type IslandArt } from "./art";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const factorColors: Record<number, number> = {
  2: 0x13cbb4, 3: 0xa16bfd, 5: 0xffb726, 7: 0xff6255,
};

const gold = 0xffc14a, honey = 0xeeb66f, cream = 0xffdfa0, mortar = 0xaa6d43, iron = 0x303147;
const tau = Math.PI * 2;
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const drum = (top: number, bottom: number, height: number, faces = 12) =>
  new THREE.CylinderGeometry(top, bottom, height, faces, 1).rotateY(Math.PI / faces);
const oval = (x: number, y: number, z: number, segments = 10) =>
  new THREE.SphereGeometry(1, segments, Math.max(5, segments / 2)).scale(x, y, z);
const tint = (hex: number, amount: number) =>
  new THREE.Color(hex).lerp(new THREE.Color(amount < 0 ? 0x181238 : 0xffffef), Math.abs(amount));

// Bake transformed parts and their paint into one draw per surface finish.
// Each returned group owns its geometry and materials, including the moving parts.
class Parts {
  private pieces: THREE.BufferGeometry[] = [];

  add(shape: THREE.BufferGeometry, paint: number | THREE.Color, x = 0, y = 0, z = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    if (g !== shape) shape.dispose();
    g.translate(x, y, z);
    g.deleteAttribute("uv");
    if (!g.getAttribute("color")) {
      const color = new THREE.Color(paint);
      const rgb = new Float32Array(g.getAttribute("position").count * 3);
      for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
      g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    }
    this.pieces.push(g);
  }

  bake(root: THREE.Group, name: string, options: THREE.MeshStandardMaterialParameters = {}) {
    const geometry = mergeGeometries(this.pieces);
    for (const piece of this.pieces) piece.dispose();
    this.pieces.length = 0;
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, flatShading: true, roughness: .8, ...options,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
}

// Wedge stones share the same arch profile as the ironwork on the gate.
function arch(stone: Parts, y: number, z: number, inside: number, outside: number, depth: number, colors = [cream, honey]) {
  const angle = Math.PI / 9;
  for (let i = 0; i < 9; i++) {
    const a = (i + .5) * angle;
    const r = i === 4 ? outside + .06 : outside;
    const inner = inside * Math.tan(angle / 2), outer = r * Math.tan(angle / 2);
    const wedge = new THREE.Shape();
    wedge.moveTo(-inner, inside);
    wedge.lineTo(inner, inside);
    wedge.lineTo(outer, r);
    wedge.lineTo(-outer, r);
    wedge.closePath();
    const block = new THREE.ExtrudeGeometry(wedge, { depth, bevelEnabled: false });
    stone.add(block.rotateZ(a - Math.PI / 2), colors[i % 2], 0, y, z - depth / 2);
  }
}

function spire(stone: Parts, trim: Parts, x: number, z: number, y: number, r: number, height: number) {
  stone.add(drum(r, r * .83, .12), 0x254858, x, y, z);
  // Overlapping tapered tile courses form a slightly flared skirt.
  const teal = [0x086169, 0x168788, 0x158083, 0x21a099];
  for (let i = 0; i < 4; i++) {
    const top = r * [ .67, .43, .22, .045 ][i];
    const base = r * [1, .78, .54, .3][i];
    stone.add(drum(top, base, height * .27), teal[i], x, y + (.125 + i * .24) * height, z);
  }
  trim.add(oval(.076, .093, .076, 8), gold, x, y + height, z);
}

export function makeKeep() {
  const root = new THREE.Group(), stone = new Parts(), trim = new Parts();
  root.name = "Tidemark keep";
  // Curtain wall, buttresses and crenels.
  stone.add(box(2.04, 1.02, 1.43), honey, 0, .51);
  stone.add(box(2.1, .17, 1.48), mortar, 0, .085);
  stone.add(box(2.1, .12, 1.49), cream, 0, 1);
  for (const side of [-1, 1]) {
    for (const z of [-.42, 0, .42]) {
      stone.add(box(.19, .28, .22), cream, side * .94, 1.14, z);
      stone.add(box(.075, .32, .09), iron, side * 1.01, .65, z);
    }
    stone.add(box(.25, .22, .26), cream, side * .34, 1.16, .62);
    stone.add(drum(.33, .38, 1.31), honey, side * .9, .655, -.65);
    stone.add(drum(.38, .34, .17), cream, side * .9, 1.27, -.65);
    spire(stone, trim, side * .9, -.65, 1.36, .46, .69);
    const x = side * .91;
    stone.add(drum(.42, .46, 1.6), 0xf6c17c, x, .8, .61);
    for (const y of [.11, .8, 1.51]) {
      stone.add(drum(.478, .478, .11), y === .11 ? mortar : cream, x, y, .61);
    }
    for (let j = 0; j < 6; j++) {
      const a = j * tau / 6;
      stone.add(box(.108, .282, .09).rotateY(a), iron,
        x + .39 * Math.sin(a), 1.18, .61 + .39 * Math.cos(a));
      stone.add(box(.164, .07, .1).rotateY(a), cream,
        x + .406 * Math.sin(a), 1, .61 + .406 * Math.cos(a));
    }
    spire(stone, trim, x, .61, 1.64, .57, .91);
  }
  // Timber doors, horizontal straps, pins and keystone.
  stone.add(box(.8, .6, .1), iron, 0, .3, .77);
  for (let i = -3; i <= 3; i++) {
    const x = i * .107;
    const h = .5 + Math.sqrt(.37 ** 2 - x ** 2);
    stone.add(box(.099, h, .115), i % 2 ? 0x7c3c24 : 0x99502b, x, h / 2, .79);
  }
  for (const y of [.17, .48]) {
    trim.add(box(.74, .073, .04), iron, 0, y, .868);
    for (const x of [-.28, 0, .28]) trim.add(oval(.035, .035, .022, 6), gold, x, y, .9);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) stone.add(box(.16, .17, .23), i % 2 ? honey : cream, side * .449, .087 + i * .17, .79);
  }
  arch(stone, .51, .79, .37, .525, .23);
  // Tall rear keep with a wave-cut banner.
  stone.add(drum(.65, .72, 1.27, 8), cream, 0, 1.54, -.27);
  stone.add(drum(.725, .68, .17, 8), honey, 0, 2.09, -.27);
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    stone.add(box(.165, .36, .09).rotateY(a), iron, .599 * Math.sin(a), 1.74, .599 * Math.cos(a) - .27);
  }
  spire(stone, trim, 0, -.27, 2.19, .87, .89);
  trim.add(drum(.025, .03, .55, 7), 0x895827, 0, 3.31, -.27);
  trim.add(oval(.06, .06, .06), gold, 0, 3.59, -.27);
  const cloth = new THREE.PlaneGeometry(.8, .33, 8, 1);
  const p = cloth.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const t = (p.getX(i) + .4) / .8;
    p.setXYZ(i, .8 * t, p.getY(i) * (1 - .85 * t) + Math.sin(t * tau) * .046, Math.sin(t * tau) * .095);
  }
  trim.add(cloth.rotateX(-.36), 0xf7382e, 0, 3.39, -.27);
  stone.bake(root, "Sandstone and tiled roofs");
  trim.bake(root, "Pennant and fittings", { side: THREE.DoubleSide, roughness: .48, metalness: .18 });
  return root;
}

export function makeTower(factor: number, level: number, art?: IslandArt) {
  const root = new THREE.Group(), stone = new Parts(), trim = new Parts(), jewel = new Parts();
  root.name = `Factor ${factor} · tier ${level}`;
  const color = factorColors[factor] ?? factorColors[2];
  const rise = level > 1 ? .45 : 0;
  if (art) {
    root.add(carvedTower(art, color, level));
  } else {
    const n = factor === 2 ? 8 : factor === 3 ? 6 : factor;
    stone.add(drum(.675, .74, .155, n), 0x59516a, 0, .0775);
    stone.add(drum(.605, .675, .145, n), 0xd29b69, 0, .226);
    stone.add(drum(.395, .538, .55 + rise, n), cream, 0, .525 + rise / 2);
    trim.add(drum(.62, .62, .048, n), gold, 0, .275);
    if (rise) {
      stone.add(drum(.55, .57, .105, n), iron, 0, .522);
      trim.add(drum(.552, .555, .045, n), gold, 0, .59);
      trim.add(drum(.53, .53, .09, n), color, 0, .655);
    }
    for (let i = 0; i < n; i++) {
      const a = i * tau / n;
      const x = Math.sin(a), z = Math.cos(a);
      stone.add(box(.18, .38, .085).rotateX(-.24).rotateY(a), iron, x * .445, .51 + rise, z * .445);
      trim.add(box(.091, .26, .09).rotateX(-.24).rotateY(a), color, x * .46, .52 + rise, z * .46);
      // Angular metal prongs cradle the levitating stone.
      trim.add(drum(.022, .117, .339, 4).rotateX(.28).rotateY(a), i % 2 ? gold : color,
        x * .513, .965 + rise, z * .513);
    }
    stone.add(drum(.565, .445, .15, n), 0x56435d, 0, .745 + rise);
    trim.add(drum(.617, .565, .102, n), color, 0, .868 + rise);
    trim.add(drum(.582, .619, .05, n), gold, 0, .933 + rise);
    stone.add(drum(.432, .432, .046, n), 0x25253d, 0, .967 + rise);
    stone.bake(root, "Carved pedestal");
    trim.bake(root, "Crown and inlay", { roughness: .34, metalness: .26 });
  }

  const crystal = new THREE.Group();
  crystal.name = "crystal";
  crystal.position.y = 1.33 + rise;
  const sides = factor === 2 ? 4 : factor;
  const r = rise ? .34 : .292;
  jewel.add(drum(r, .025, .31, sides), tint(color, -.36), 0, -.155);
  jewel.add(drum(r * .88, r, .185, sides), color, 0, .092);
  jewel.add(drum(.012, r * .88, .202, sides), tint(color, .31), 0, .286);
  if (rise) {
    for (let i = 0; i < 3; i++) {
      const a = tau * i / 3;
      jewel.add(new THREE.OctahedronGeometry(.093).scale(1, 1.66, 1),
        tint(color, .2), .42 * Math.sin(a), .07, .42 * Math.cos(a));
    }
  }
  jewel.bake(crystal, "Prism", { roughness: .22, metalness: .16, emissive: color, emissiveIntensity: .32 });
  root.add(crystal);
  return root;
}

export function makeSlime(value: number, boss: boolean) {
  const root = new THREE.Group(), jelly = new Parts(), face = new Parts(), hat = new Parts();
  root.name = boss ? "Jelly monarch" : "Orchard jelly";
  const base = boss ? 0xea437b : [0xff8119, 0xff662d, 0xff9c1d, 0xff5b3c][value % 4];
  // Squash the underside, add a scalloped foot and lean the dome to one side.
  const body = new THREE.SphereGeometry(1, 24, 14);
  const p = body.getAttribute("position");
  const rgb = new Float32Array(p.count * 3);
  const foot = tint(base, -.28), top = tint(base, .18);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const lobes = Math.sin(Math.atan2(z, x) * 6) * Math.max(0, -y) * .22;
    const r = .53 * (1 - .22 * y + lobes);
    p.setXYZ(i, x * r + .058 * y * y, Math.max(0, .382 + .504 * y), z * r * .95);
    foot.clone().lerp(top, Math.min(1, (y + .8) * .56)).toArray(rgb, i * 3);
  }
  body.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
  body.computeVertexNormals();
  jelly.add(body, base);
  // Facial details sit on the upward-facing slope so they read from above.
  for (const side of [-1, 1]) {
    face.add(oval(.057, .102, .046).rotateX(-.58).rotateY(side * .36), 0x26182e, .166 * side, .584, .388);
    face.add(oval(.022, .025, .022, 6), 0xfffdf2, .164 * side - .009, .636, .405);
    face.add(oval(.073, .034, .026, 8).rotateX(-.46).rotateY(side * .61), 0xfc4941, .305 * side, .487, .355);
  }
  const smile = new THREE.TorusGeometry(.06, .014, 5, 9, 1.88);
  face.add(smile.rotateZ(Math.PI * 1.5 - .94).rotateX(-.48), 0x45162b, 0, .547, .442);
  face.add(oval(.083, .031, .03, 8).rotateZ(.37).rotateX(-.9), 0xfff3c9, -.197, .773, .165);
  face.add(oval(.027, .025, .025, 6), 0xfff3c9, -.3, .708, .17);

  if (boss) {
    hat.add(drum(.294, .259, .121, 10), gold, 0, .855);
    hat.add(drum(.27, .264, .05, 10), 0xf39925, 0, .817);
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      const x = Math.sin(a), z = Math.cos(a);
      hat.add(drum(.022, .154, .213, 4).rotateX(.23).rotateY(a), gold, x * .24, .984, z * .24);
      hat.add(oval(.04, .04, .04, 6), 0xffe493, x * .265, 1.093, z * .265);
    }
    hat.add(new THREE.OctahedronGeometry(.087), 0x41e8e1, 0, .89, .272);
    root.scale.setScalar(1.42);
  } else if (value % 3 === 0) {
    hat.add(oval(.072, .165, .042, 8).rotateZ(-.78), 0x91ca44, .144, .93, 0);
    hat.add(oval(.068, .126, .039, 8).rotateZ(.89), 0x4c9d47, -.043, .917, 0);
  }
  jelly.bake(root, "Jelly", { flatShading: false, roughness: .24, emissive: base, emissiveIntensity: .115 });
  face.bake(root, "Expression", { flatShading: false, roughness: .43 });
  if (boss || value % 3 === 0) hat.bake(root, "Crest", { roughness: .36, metalness: boss ? .22 : 0 });
  return root;
}

export function makePortal() {
  const root = new THREE.Group(), stone = new Parts(), magic = new Parts();
  root.name = "Violet gate";
  for (const side of [-1, 1]) {
    const x = .743 * side;
    stone.add(box(.427, .206, .655), 0x423453, x, .103);
    stone.add(box(.345, .116, .525), gold, x, .243);
    stone.add(box(.29, .758, .476), 0x65557a, x, .66);
    stone.add(box(.391, .111, .57), 0x413452, x, .987);
    magic.add(box(.055, .619, .036), 0xc492ff, x, .624, .239);
    magic.add(new THREE.OctahedronGeometry(.14).scale(.71, 1.42, .63), 0xf2a2ff, x, .986, .29);
  }
  arch(stone, 1.036, 0, .585, .906, .48, [0x7e75a6, 0x635984]);
  for (const [r, color] of [[.55, 0xc681ff], [.665, 0x712ad9], [.84, 0x4d3874]]) {
    magic.add(new THREE.TorusGeometry(r, .031, 6, 24, Math.PI), color, 0, 1.035, .237);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i + .5) * Math.PI / 9;
    magic.add(new THREE.OctahedronGeometry(i === 4 ? .15 : .068).rotateZ(a), i === 4 ? 0xffd675 : 0xeab5ff,
      .745 * Math.cos(a), 1.035 + .745 * Math.sin(a), .26);
  }
  // Nested violet bands recede into the doorway.
  for (let i = 0; i < 5; i++) {
    const r = .595 - i * .108;
    const color = [0x8d36e4, 0x542490, 0x441873, 0x271043, 0x150827][i];
    magic.add(oval(r, r * 1.39, .066, 16), color, 0, .813, -.02 + i * .035);
  }
  stone.bake(root, "Violet gate pillars");
  magic.bake(root, "Rift and runes", { emissive: 0x8518f2, emissiveIntensity: .18, roughness: .37 });
  return root;
}
