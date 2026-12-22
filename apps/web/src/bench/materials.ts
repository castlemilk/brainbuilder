import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace,
  type BufferGeometry, type Material, type Object3D,
} from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { foundation } from "@brainbuilder/design-system";

type Triple = [number, number, number];
export type Casing = keyof typeof foundation.casing;
export type Paint = "casing" | "white" | "go" | "flow" | "field" | "ink";

/** Shared moulded-plastic materials and simple solids. One toolbox per stage. */
export class Toolbox {
  readonly paints: Record<Paint, MeshPhysicalMaterial>;
  readonly glass: MeshPhysicalMaterial;
  private readonly sphere = new SphereGeometry(1, 28, 20);

  constructor(casing: Casing = "chalk") {
    const { bench } = foundation;
    const plastic = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.22 });
    this.paints = {
      // The blue room light cools reds, so this one starts a little warmer than the token.
      casing: plastic(foundation.casing[casing]), white: plastic(bench.casing), go: plastic("#ff4522"),
      // The field blue would vanish against the bench, so parts use a lighter one.
      flow: plastic(bench.flow), field: plastic("#5b74ff"), ink: plastic(bench.ink),
    };
    this.glass = new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.26, depthWrite: false, side: DoubleSide, envMapIntensity: 1.6 });
  }
  setCasing(casing: Casing) {
    this.paints.casing.color.set(foundation.casing[casing]);
  }

  mesh(geometry: BufferGeometry, material: Material, parent?: Object3D, position: Triple = [0, 0, 0], rotation: Triple = [0, 0, 0]) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = mesh.receiveShadow = material !== this.glass;
    parent?.add(mesh);
    return mesh;
  }
  ball(paint: Paint, radius: number, parent?: Object3D, position?: Triple) {
    const mesh = this.mesh(this.sphere, this.paints[paint], parent, position);
    mesh.scale.setScalar(radius);
    return mesh;
  }
  /** Box with rounded sides and soft edges, facing the camera. */
  slab(width: number, height: number, depth: number, radius = 0.14) {
    const edge = Math.min(radius * 0.6, depth * 0.45, 0.14);
    const geometry = new ExtrudeGeometry(roundedShape(width, height, radius), {
      depth: depth - edge * 2, bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelOffset: -edge, bevelSegments: 4, curveSegments: 10,
    });
    return toCreasedNormals(geometry.translate(0, 0, -(depth - edge * 2) / 2), 0.6);
  }
  rod(radius: number, length: number, top = radius) {
    return new CylinderGeometry(top, radius, length, 32);
  }
  private readonly prints = new Map<string, { map: CanvasTexture; ratio: number }>();
  /** Words printed flat on a plate. `size` is the height of the letters. */
  print(text: string, size: number, parent?: Object3D, position: Triple = [0, 0, 0], colour: "ink" | "white" = "ink") {
    const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
    mesh.position.set(...position);
    mesh.renderOrder = 2;
    mesh.userData.size = size;
    mesh.userData.colour = colour;
    parent?.add(mesh);
    this.reprint(mesh, text);
    return mesh;
  }
  reprint(mesh: Mesh, text: string) {
    const { size, colour } = mesh.userData as { size: number; colour: "ink" | "white" };
    const key = `${colour}:${text}`;
    let made = this.prints.get(key);
    if (!made) {
      const canvas = document.createElement("canvas");
      const pen = canvas.getContext("2d")!;
      const font = `700 72px Unbounded, "Arial Rounded MT Bold", sans-serif`;
      pen.font = font;
      canvas.width = Math.ceil(pen.measureText(text || " ").width + 24);
      canvas.height = 108;
      pen.font = font;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillStyle = colour === "ink" ? foundation.bench.ink : "#ffffff";
      pen.fillText(text, canvas.width / 2, 58);
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 4;
      made = { map, ratio: canvas.width / canvas.height };
      this.prints.set(key, made);
    }
    (mesh.material as MeshBasicMaterial).map = made.map;
    (mesh.material as MeshBasicMaterial).needsUpdate = true;
    mesh.scale.set(size * 1.5 * made.ratio, size * 1.5, 1);
  }
  dispose() {
    for (const { map } of this.prints.values()) map.dispose();
    this.prints.clear();
  }
  block(size: number) {
    return new BoxGeometry(size, size, size);
  }
  /** Every part stands on the same foot: a soft white plinth on a red plate. Returns the height of its top. */
  plinth(parent: Object3D, width = 3, depth = 2, height = 0.7) {
    const foot = new Group();
    const footprint = (w: number, d: number, h: number, bevel: number) =>
      toCreasedNormals(new ExtrudeGeometry(roundedShape(w, d, Math.min(w, d) * 0.42), {
        depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 8, curveSegments: 20,
      }).rotateX(-Math.PI / 2).translate(0, bevel, 0), 0.6);
    this.mesh(footprint(width + 0.12, depth + 0.12, 0.2, 0.05), this.paints.go, foot);
    this.mesh(footprint(width, depth, height, Math.min(0.26, height * 0.42)), this.paints.casing, foot, [0, 0.18, 0]);
    parent.add(foot);
    return 0.18 + height;
  }
}

function roundedShape(width: number, height: number, radius: number) {
  const shape = new Shape();
  const x = width / 2 - radius;
  const y = height / 2 - radius;
  shape.absarc(x, y, radius, 0, Math.PI / 2);
  shape.absarc(-x, y, radius, Math.PI / 2, Math.PI);
  shape.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5);
  shape.absarc(x, -y, radius, Math.PI * 1.5, Math.PI * 2);
  return shape;
}
