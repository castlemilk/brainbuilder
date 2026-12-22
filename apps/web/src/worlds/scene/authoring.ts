import * as THREE from "three";
import type {
  WorldConnection,
  WorldDefinition,
  WorldId,
} from "@brainbuilder/learning-model";

export const LAB_COLORS = {
  canvas: 0x071629,
  void: 0x091d35,
  navy: 0x102b50,
  navyMid: 0x17456a,
  navyLight: 0x28627d,
  cyan: 0x51e4ef,
  cyanDeep: 0x108fa9,
  cyanSoft: 0x9deef3,
  white: 0xeaf8ff,
  silver: 0xb8d7e5,
  blueWhite: 0xd5f3f6,
  route: 0x82ffd8,
  amber: 0xffc75a,
  coral: 0xff6e83,
  coralDark: 0x9c3856,
  soil: 0x1d4658,
  soilDeep: 0x102d49,
};

export type ResourceStore = {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometry: <T extends THREE.BufferGeometry>(
    key: string,
    factory: () => T,
  ) => T;
  material: (
    key: string,
    color: number,
    options?: Partial<THREE.MeshStandardMaterialParameters>,
  ) => THREE.MeshStandardMaterial;
  freshMaterial: (
    color: number,
    options?: Partial<THREE.MeshStandardMaterialParameters>,
  ) => THREE.MeshStandardMaterial;
};

export type LinkEntry = {
  connection: WorldConnection;
  material: THREE.Material;
  barrier: THREE.Object3D;
  label: THREE.Sprite;
  closedLabel: THREE.Sprite | null;
  trace: THREE.Object3D | null;
};

export type DioramaBuild = {
  stationById: Map<string, THREE.Vector3>;
  stationMarkers: Map<string, THREE.Group>;
  links: LinkEntry[];
  waterMarker: THREE.Group | null;
  waterMarkerLabel: THREE.Sprite | null;
  packetMarker: THREE.Group | null;
  packetMarkerLabel: THREE.Sprite | null;
};

export type SceneBuildContext = {
  scene: THREE.Scene;
  definition: WorldDefinition;
  connections: WorldConnection[];
  worldId: WorldId;
  resources: ResourceStore;
  pickable: THREE.Object3D[];
};

const fallbackStations: Array<[number, number, number]> = [
  [-3.8, 0.22, -1.8],
  [-1.6, 0.25, -2.9],
  [1, 0.28, -2.4],
  [3.6, 0.2, -0.9],
  [2.7, 0.3, 2],
  [-1.2, 0.22, 2.6],
];

export function createResourceStore(): ResourceStore {
  const geometryCache = new Map<string, THREE.BufferGeometry>();
  const materialCache = new Map<string, THREE.MeshStandardMaterial>();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  return {
    geometries,
    materials,
    textures,
    geometry<T extends THREE.BufferGeometry>(key: string, factory: () => T) {
      const cached = geometryCache.get(key);
      if (cached) return cached as T;
      const created = factory();
      geometryCache.set(key, created);
      geometries.push(created);
      return created;
    },
    material(key, color, options = {}) {
      const cached = materialCache.get(key);
      if (cached) return cached;
      const created = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.68,
        metalness: 0.08,
        ...options,
      });
      materialCache.set(key, created);
      materials.push(created);
      return created;
    },
    freshMaterial(color, options = {}) {
      const created = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.68,
        metalness: 0.08,
        ...options,
      });
      materials.push(created);
      return created;
    },
  };
}

export function stationPositions(definition: WorldDefinition) {
  return new Map(
    definition.stations.map((station, index) => [
      station.id,
      new THREE.Vector3(
        Number.isFinite(station.position?.[0])
          ? station.position[0]
          : fallbackStations[index]?.[0] ?? 0,
        Number.isFinite(station.position?.[1])
          ? station.position[1]
          : fallbackStations[index]?.[1] ?? 0.2,
        Number.isFinite(station.position?.[2])
          ? station.position[2]
          : fallbackStations[index]?.[2] ?? 0,
      ),
    ]),
  );
}

function mesh<T extends THREE.BufferGeometry>(
  geometry: T,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const created = new THREE.Mesh(geometry, material);
  parent.add(created);
  return created;
}

function box(
  store: ResourceStore,
  key: string,
  size: [number, number, number],
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const geometry = store.geometry(key, () => new THREE.BoxGeometry(...size));
  return mesh(geometry, material, parent);
}

function cylinder(
  store: ResourceStore,
  key: string,
  radius: number,
  height: number,
  material: THREE.Material,
  parent: THREE.Object3D,
  radialSegments = 16,
) {
  const geometry = store.geometry(
    key,
    () => new THREE.CylinderGeometry(radius, radius * 1.03, height, radialSegments),
  );
  return mesh(geometry, material, parent);
}

function sphere(
  store: ResourceStore,
  key: string,
  radius: number,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const geometry = store.geometry(key, () => new THREE.SphereGeometry(radius, 18, 12));
  return mesh(geometry, material, parent);
}

function torus(
  store: ResourceStore,
  key: string,
  radius: number,
  tube: number,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const geometry = store.geometry(key, () => new THREE.TorusGeometry(radius, tube, 8, 24));
  return mesh(geometry, material, parent);
}

function extrudedPlate(
  store: ResourceStore,
  key: string,
  points: Array<[number, number]>,
  depth: number,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const geometry = store.geometry(key, () => {
    const shape = new THREE.Shape();
    points.forEach(([x, z], index) => {
      if (index === 0) shape.moveTo(x, z);
      else shape.lineTo(x, z);
    });
    shape.closePath();
    const created = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      curveSegments: 2,
    });
    created.rotateX(-Math.PI / 2);
    return created;
  });
  return mesh(geometry, material, parent);
}

function addLabelTexture(
  store: ResourceStore,
  text: string,
  fill: string,
  textColor = "#eaf8ff",
) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = fill;
  context.beginPath();
  context.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 24);
  context.fill();
  context.fillStyle = textColor;
  context.font = `700 ${text.length > 14 ? 28 : text.length > 9 ? 38 : 64}px Outfit, Arial, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text.slice(0, 24), 128, 65);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  store.textures.push(texture);
  return texture;
}

function label(
  store: ResourceStore,
  text: string,
  parent: THREE.Object3D,
  position: THREE.Vector3,
  options: { fill?: string; color?: string; scale?: number } = {},
) {
  const texture = addLabelTexture(
    store,
    text,
    options.fill ?? "rgba(9, 29, 53, .95)",
    options.color ?? "#eaf8ff",
  );
  if (!texture) return null;
  const material = new THREE.SpriteMaterial({
    map: texture,
    depthTest: false,
    transparent: true,
  });
  store.materials.push(material);
  const sprite = new THREE.Sprite(material);
  const scale = options.scale ?? 1;
  sprite.scale.set(1.34 * scale, 0.62 * scale, 1);
  sprite.position.copy(position);
  parent.add(sprite);
  return sprite;
}

function between(
  store: ResourceStore,
  key: string,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const direction = end.clone().sub(start);
  const geometry = store.geometry(
    key,
    () => new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
  );
  const created = mesh(geometry, material, parent);
  created.position.copy(start).add(end).multiplyScalar(0.5);
  created.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );
  return created;
}

function tube(
  store: ResourceStore,
  key: string,
  points: THREE.Vector3[],
  radius: number,
  material: THREE.Material,
  parent: THREE.Object3D,
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = store.geometry(
    key,
    () => new THREE.TubeGeometry(curve, Math.max(8, points.length * 8), radius, 6, false),
  );
  return mesh(geometry, material, parent);
}

function addStationMarker(
  context: SceneBuildContext,
  station: WorldDefinition["stations"][number],
  position: THREE.Vector3,
  stationMarkers: Map<string, THREE.Group>,
) {
  const { scene, resources, pickable } = context;
  const marker = new THREE.Group();
  marker.name = `station-marker-${station.id}`;
  const markerLift =
    context.worldId === "network"
      ? 1.32
      : {
          pond: 0.38,
          air: 0.18,
          cloud: 1.42,
          hillside: 0.56,
          soil: 0.35,
          aquifer: 0.26,
        }[station.id] ?? 0.18;
  marker.position.copy(position).add(new THREE.Vector3(0, markerLift, 0));
  marker.userData.stationId = station.id;
  // Selection is stateful per station. Keep a material per marker so selecting
  // one station cannot recolor every marker that shares the static role.
  const stationAccent = resources.freshMaterial(LAB_COLORS.cyan, {
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.32,
    roughness: 0.38,
    metalness: 0.18,
  });

  const selection = torus(
    resources,
    "station-selection-ring",
    0.48,
    0.06,
    stationAccent,
    marker,
  );
  selection.rotation.x = Math.PI / 2;
  selection.userData.stationId = station.id;
  selection.userData.stationAccent = true;
  const pin = sphere(
    resources,
    "station-pin",
    0.17,
    stationAccent,
    marker,
  );
  pin.position.y = 0.23;
  pin.userData.stationId = station.id;
  pin.userData.stationAccent = true;
  const stem = cylinder(
    resources,
    "station-stem",
    0.028,
    0.26,
    stationAccent,
    marker,
    8,
  );
  stem.position.y = 0.1;
  stem.userData.stationId = station.id;
  stem.userData.stationAccent = true;
  scene.add(marker);
  pickable.push(selection, pin, stem);
  stationMarkers.set(station.id, marker);

  const stationLabel = label(
    resources,
    station.label,
    marker,
    new THREE.Vector3(0, context.worldId === "network" ? 0.72 : 0.84, 0),
    {
      fill: "rgba(8, 33, 61, .96)",
      scale: station.label.length > 14 ? 0.68 : station.label.length > 8 ? 0.78 : 0.9,
    },
  );
  if (stationLabel) {
    stationLabel.userData.stationId = station.id;
    pickable.push(stationLabel);
  }
}

function addFoundation(context: SceneBuildContext) {
  const { scene, resources } = context;
  const base = cylinder(
    resources,
    "island-foundation",
    5.45,
    0.42,
    resources.material("foundation", LAB_COLORS.void, { roughness: 0.86, metalness: 0.14 }),
    scene,
    32,
  );
  base.position.y = -0.1;
  const top = cylinder(
    resources,
    "island-top",
    5.16,
    0.12,
    resources.material("foundationTop", LAB_COLORS.navy, { roughness: 0.76, metalness: 0.12 }),
    scene,
    32,
  );
  top.position.y = 0.18;
  torus(
    resources,
    "island-rim",
    5.12,
    0.045,
    resources.material("rimSignal", LAB_COLORS.cyanDeep, { emissive: LAB_COLORS.cyanDeep, emissiveIntensity: 0.32 }),
    scene,
  ).rotation.x = Math.PI / 2;
}

function addWatershed(context: SceneBuildContext, stationById: Map<string, THREE.Vector3>, build: DioramaBuild) {
  const { scene, resources } = context;
  addFoundation(context);
  const position = (id: string, fallback: [number, number, number]) =>
    stationById.get(id)?.clone() ?? new THREE.Vector3(...fallback);
  const pondPosition = position("pond", [-4, 0, 2]);
  const airPosition = position("air", [-2, 2, -1]);
  const cloudPosition = position("cloud", [0, 3, -3]);
  const hillsidePosition = position("hillside", [2, 1, -1]);
  const soilPosition = position("soil", [2, 0, 2]);
  const aquiferPosition = position("aquifer", [4, 0, 3]);

  const land = extrudedPlate(
    resources,
    "watershed-land-plate",
    [[-4.8, -2.4], [-3.4, -3.7], [-0.8, -3.9], [2.8, -3.1], [4.8, -1.2], [4.5, 1.9], [2.8, 3.8], [-0.5, 3.6], [-3.9, 3.1], [-4.8, -2.4]],
    0.34,
    resources.material("land", LAB_COLORS.navyMid, { roughness: 0.78, metalness: 0.12 }),
    scene,
  );
  land.position.y = 0.18;

  const contourMaterial = resources.material("contour", LAB_COLORS.cyanDeep, {
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });
  // Build the hillside as low, stepped terraces. A tall solid cylinder would
  // hide the river and bury the hillside station's current-water marker.
  const hillLower = cylinder(resources, "watershed-hill-lower", 1.62, 0.34, resources.material("hill", LAB_COLORS.navyLight), scene, 8);
  hillLower.position.copy(hillsidePosition).setY(0.38);
  hillLower.scale.z = 0.78;
  const hillMiddle = cylinder(resources, "watershed-hill-middle", 1.26, 0.4, resources.material("ridge", LAB_COLORS.navy), scene, 8);
  hillMiddle.position.copy(hillsidePosition).setY(0.74);
  hillMiddle.scale.z = 0.78;
  const hillUpper = cylinder(resources, "watershed-hill-upper", 0.88, 0.42, resources.material("hillUpper", LAB_COLORS.navyLight), scene, 8);
  hillUpper.position.copy(hillsidePosition).setY(1.12);
  hillUpper.scale.z = 0.78;
  torus(resources, "hill-contour-lower", 1.55, 0.032, contourMaterial, scene).position.copy(hillLower.position).setY(0.56);
  torus(resources, "hill-contour-middle", 1.2, 0.032, contourMaterial, scene).position.copy(hillMiddle.position).setY(0.95);
  torus(resources, "hill-contour-upper", 0.82, 0.028, contourMaterial, scene).position.copy(hillUpper.position).setY(1.35);
  const ridge = cylinder(resources, "watershed-ridge", 1.05, 1.45, resources.material("ridge", LAB_COLORS.navy), scene, 7);
  ridge.position.copy(soilPosition).add(new THREE.Vector3(0.52, 0.73, -0.8));
  ridge.scale.z = 0.85;

  const soilPlate = extrudedPlate(
    resources,
    "soil-cutaway",
    [[-0.9, -0.52], [0.9, -0.52], [0.9, 0.52], [-0.9, 0.52]],
    0.14,
    resources.material("soilLayer", LAB_COLORS.soil, { roughness: 0.92 }),
    scene,
  );
  soilPlate.position.copy(soilPosition).setY(0.29);
  soilPlate.rotation.y = -0.3;

  const pond = cylinder(resources, "watershed-pond", 1.45, 0.12, resources.material("water", LAB_COLORS.cyanDeep, {
    color: LAB_COLORS.cyanDeep,
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.34,
    roughness: 0.26,
    metalness: 0.18,
    transparent: true,
    opacity: 0.9,
  }), scene, 32);
  pond.name = "watershed-pond";
  pond.position.copy(pondPosition).setY(pondPosition.y + 0.28);
  pond.scale.z = 0.72;
  const pondRim = torus(resources, "pond-rim", 1.48, 0.055, contourMaterial, scene);
  pondRim.position.copy(pond.position).setY(pond.position.y + 0.02);
  pondRim.rotation.x = Math.PI / 2;

  const aquiferShell = cylinder(resources, "aquifer-shell", 1.08, 0.22, resources.material("aquiferShell", LAB_COLORS.soilDeep), scene, 12);
  aquiferShell.position.copy(aquiferPosition).setY(-0.13);
  aquiferShell.scale.z = 0.7;
  const aquifer = cylinder(resources, "aquifer-water", 0.78, 0.14, resources.material("aquiferWater", LAB_COLORS.cyan, {
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  }), scene, 16);
  aquifer.position.copy(aquiferPosition).setY(0.02);
  aquifer.scale.z = 0.62;

  const cloud = new THREE.Group();
  cloud.name = "watershed-cloud";
  cloud.position.copy(cloudPosition).add(new THREE.Vector3(0, 0.48, 0));
  scene.add(cloud);
  sphere(resources, "cloud-small", 0.54, resources.material("cloud", LAB_COLORS.white, { roughness: 0.35, metalness: 0 }), cloud).position.set(-0.72, 0, 0);
  sphere(resources, "cloud-large", 0.76, resources.material("cloud", LAB_COLORS.white, { roughness: 0.35, metalness: 0 }), cloud).position.set(0, 0.14, 0);
  sphere(resources, "cloud-small-right", 0.5, resources.material("cloud", LAB_COLORS.white, { roughness: 0.35, metalness: 0 }), cloud).position.set(0.72, 0.02, 0);
  const airBand = torus(resources, "cloud-air-band", 1.12, 0.028, contourMaterial, cloud);
  airBand.rotation.x = Math.PI / 2;
  airBand.position.y = -0.62;

  const airNode = new THREE.Group();
  airNode.position.copy(airPosition);
  scene.add(airNode);
  const airCore = sphere(resources, "air-core", 0.34, resources.material("air", LAB_COLORS.cyanSoft, {
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.72,
  }), airNode);
  airCore.scale.set(1, 1.4, 1);
  torus(resources, "air-ring", 0.64, 0.026, contourMaterial, airNode).rotation.x = Math.PI / 2;

  const riverPoints = [
    hillsidePosition.clone().setY(hillsidePosition.y + 0.34),
    hillsidePosition.clone().lerp(pondPosition, 0.3).setY(0.62),
    hillsidePosition.clone().lerp(pondPosition, 0.68).setY(0.42),
    pondPosition.clone().setY(pondPosition.y + 0.34),
  ];
  tube(resources, "watershed-river", riverPoints, 0.11, resources.material("river", LAB_COLORS.cyan, {
    emissive: LAB_COLORS.cyanDeep,
    emissiveIntensity: 0.3,
    roughness: 0.28,
  }), scene);

  const sun = sphere(resources, "sun-core", 0.42, resources.material("sun", LAB_COLORS.amber, {
    emissive: LAB_COLORS.amber,
    emissiveIntensity: 0.55,
  }), scene);
  sun.position.copy(cloudPosition).add(new THREE.Vector3(-2, 0.55, -0.55));
  torus(resources, "sun-ring", 0.65, 0.035, resources.material("sunRing", LAB_COLORS.amber, { emissive: LAB_COLORS.amber, emissiveIntensity: 0.34 }), scene).position.copy(sun.position);

  const droplet = new THREE.Group();
  droplet.name = "current-water-marker";
  droplet.position.copy(pondPosition).add(new THREE.Vector3(0, 0.48, 0));
  const drop = sphere(resources, "water-drop", 0.22, resources.material("waterDrop", LAB_COLORS.cyanSoft, {
    emissive: LAB_COLORS.cyan,
    emissiveIntensity: 0.66,
    roughness: 0.18,
  }), droplet);
  drop.scale.set(0.8, 1.3, 0.8);
  const tip = mesh(resources.geometry("water-drop-tip", () => new THREE.ConeGeometry(0.16, 0.42, 12)), resources.material("waterDrop", LAB_COLORS.cyanSoft, { emissive: LAB_COLORS.cyan, emissiveIntensity: 0.66 }), droplet);
  tip.position.y = 0.42;
  const markerRing = torus(resources, "water-marker-ring", 0.38, 0.028, resources.material("waterMarkerRing", LAB_COLORS.route, { emissive: LAB_COLORS.route, emissiveIntensity: 0.65 }), droplet);
  markerRing.rotation.x = Math.PI / 2;
  scene.add(droplet);
  build.waterMarker = droplet;
  build.waterMarkerLabel = label(resources, "current water", droplet, new THREE.Vector3(0, 1, 0), { fill: "rgba(8, 77, 106, .96)", scale: 0.72 });
}

function pylon(
  context: SceneBuildContext,
  station: WorldDefinition["stations"][number],
  position: THREE.Vector3,
  index: number,
) {
  const { resources, scene } = context;
  const root = new THREE.Group();
  root.name = `pylon-${station.id}`;
  root.position.copy(position);
  scene.add(root);
  const base = cylinder(resources, "pylon-base", 0.62, 0.16, resources.material("pylonBase", LAB_COLORS.navyLight), root, 8);
  base.position.y = 0.1;
  const ring = torus(resources, "pylon-ring", 0.5, 0.038, resources.material("pylonRing", LAB_COLORS.cyanDeep, { emissive: LAB_COLORS.cyanDeep, emissiveIntensity: 0.55 }), root);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.34;
  const core = cylinder(resources, "pylon-core", 0.27, 0.92, resources.material("pylonCore", index % 2 ? LAB_COLORS.navy : LAB_COLORS.navyMid, { metalness: 0.36, roughness: 0.4 }), root, 6);
  core.position.y = 0.63;
  const cap = cylinder(resources, "pylon-cap", 0.4, 0.12, resources.material("pylonCap", LAB_COLORS.white, { metalness: 0.32, roughness: 0.3 }), root, 8);
  cap.position.y = 1.14;
  const signal = cylinder(resources, "pylon-signal", 0.055, 0.58, resources.material("pylonSignal", LAB_COLORS.cyan, { emissive: LAB_COLORS.cyan, emissiveIntensity: 0.78, metalness: 0.02, roughness: 0.26 }), root, 8);
  signal.position.y = 0.64;
  const fin = box(resources, "pylon-fin", [0.05, 0.44, 0.58], resources.material("pylonFin", LAB_COLORS.cyanDeep, { metalness: 0.3, roughness: 0.42 }), root);
  fin.position.set(0.42, 0.62, 0);
  fin.rotation.z = -0.22;
  const finTwo = fin.clone();
  finTwo.position.x = -0.42;
  root.add(finTwo);
  if (station.id === "observatory") {
    const crown = torus(resources, "goal-crown", 0.58, 0.05, resources.material("goalCrown", LAB_COLORS.route, { emissive: LAB_COLORS.route, emissiveIntensity: 0.8 }), root);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.36;
    const beacon = sphere(resources, "goal-beacon", 0.15, resources.material("goalBeacon", LAB_COLORS.amber, { emissive: LAB_COLORS.amber, emissiveIntensity: 0.85 }), root);
    beacon.position.y = 1.5;
  }
}

function addNetwork(context: SceneBuildContext, stationById: Map<string, THREE.Vector3>, build: DioramaBuild) {
  const { scene, resources } = context;
  addFoundation(context);
  const commandDeck = cylinder(resources, "command-deck", 1.56, 0.16, resources.material("commandDeck", LAB_COLORS.navyLight, { metalness: 0.28 }), scene, 12);
  commandDeck.position.y = 0.3;
  const commandRing = torus(resources, "command-ring", 1.45, 0.05, resources.material("commandRing", LAB_COLORS.cyan, { emissive: LAB_COLORS.cyanDeep, emissiveIntensity: 0.44 }), scene);
  commandRing.rotation.x = Math.PI / 2;
  commandRing.position.y = 0.42;
  label(resources, "network", scene, new THREE.Vector3(0, 0.65, 0), { fill: "rgba(8, 33, 61, .96)", scale: 0.7 });
  context.definition.stations.forEach((station, index) => {
    const stationPosition = stationById.get(station.id);
    if (stationPosition) pylon(context, station, stationPosition.clone(), index);
  });

  context.connections.forEach((connection, index) => {
    const start = stationById.get(connection.from);
    const end = stationById.get(connection.to);
    if (!start || !end || start.equals(end)) return;
    const liftedStart = start.clone().setY(Math.max(0.42, start.y) + 0.12);
    const liftedEnd = end.clone().setY(Math.max(0.42, end.y) + 0.12);
    const direction = liftedEnd.clone().sub(liftedStart);
    const length = direction.length();
    const bridgeMaterial = resources.freshMaterial(connection.blocked ? LAB_COLORS.coralDark : LAB_COLORS.cyanDeep, {
      metalness: 0.45,
      roughness: 0.38,
      emissive: connection.blocked ? LAB_COLORS.coralDark : LAB_COLORS.cyanDeep,
      emissiveIntensity: connection.blocked ? 0.15 : 0.3,
      transparent: true,
      opacity: connection.blocked ? 0.44 : 0.92,
    });
    const deck = box(resources, `bridge-deck-${index}`, [length, 0.14, 0.3], bridgeMaterial, scene);
    deck.position.copy(liftedStart).add(liftedEnd).multiplyScalar(0.5);
    deck.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), direction.normalize());
    const railMaterial = resources.material("bridgeRail", LAB_COLORS.silver, { metalness: 0.5, roughness: 0.34 });
    const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).normalize();
    [-0.14, 0.14].forEach((offset, railIndex) => {
      between(resources, `bridge-rail-${index}-${railIndex}`, liftedStart.clone().add(perpendicular.clone().multiplyScalar(offset)).setY(liftedStart.y + 0.16), liftedEnd.clone().add(perpendicular.clone().multiplyScalar(offset)).setY(liftedEnd.y + 0.16), 0.035, railMaterial, scene);
    });
    const trace = tube(resources, `bridge-trace-${index}`, [liftedStart.clone().setY(liftedStart.y + 0.25), liftedEnd.clone().setY(liftedEnd.y + 0.25)], 0.055, resources.material("routeTrace", LAB_COLORS.route, { emissive: LAB_COLORS.route, emissiveIntensity: 0.72, transparent: true, opacity: 0.9 }), scene);
    trace.visible = false;
    const barrier = new THREE.Group();
    barrier.name = `closed-barrier-${connection.from}-${connection.to}`;
    const barrierMaterial = resources.material("barrier", LAB_COLORS.coral, { emissive: LAB_COLORS.coralDark, emissiveIntensity: 0.28, metalness: 0.1 });
    [-1, 0, 1].forEach((barrierIndex) => {
      const post = box(resources, "barrier-post", [0.07, 0.46, 0.07], barrierMaterial, barrier);
      post.position.copy(liftedStart).add(liftedEnd).multiplyScalar(0.5).add(perpendicular.clone().multiplyScalar(barrierIndex * 0.25));
      post.position.y += 0.18;
      post.rotation.z = -0.5;
    });
    scene.add(barrier);
    const midpoint = liftedStart.clone().add(liftedEnd).multiplyScalar(0.5);
    const costLabel = label(resources, String(connection.cost), scene, midpoint.clone().setY(midpoint.y + 0.58), { fill: "rgba(234, 248, 255, .96)", color: "#071629", scale: 0.9 });
    if (!costLabel) return;
    const closedLabel = label(resources, "closed", scene, midpoint.clone().setY(midpoint.y + 0.96), { fill: "rgba(255, 110, 131, .96)", color: "#071629", scale: 0.76 });
    if (closedLabel) closedLabel.visible = connection.blocked;
    build.links.push({ connection, material: bridgeMaterial, barrier, label: costLabel, closedLabel, trace });
  });

  const packet = new THREE.Group();
  packet.name = "current-packet-marker";
  const core = sphere(resources, "packet-core", 0.2, resources.material("packetCore", LAB_COLORS.route, { emissive: LAB_COLORS.route, emissiveIntensity: 0.76, roughness: 0.2 }), packet);
  core.scale.set(1, 1.28, 1);
  const packetRing = torus(resources, "packet-ring", 0.36, 0.028, resources.material("packetRing", LAB_COLORS.cyan, { emissive: LAB_COLORS.cyan, emissiveIntensity: 0.62 }), packet);
  packetRing.rotation.x = Math.PI / 2;
  scene.add(packet);
  build.packetMarker = packet;
  build.packetMarkerLabel = label(resources, "current packet", packet, new THREE.Vector3(0, 0.72, 0), { fill: "rgba(8, 77, 106, .96)", scale: 0.72 });
}

function addWatershedLinks(context: SceneBuildContext, stationById: Map<string, THREE.Vector3>, build: DioramaBuild) {
  const { resources, scene } = context;
  context.connections.forEach((connection, index) => {
    const start = stationById.get(connection.from);
    const end = stationById.get(connection.to);
    if (!start || !end) return;
    const path = [start.clone().setY(start.y + 0.26), start.clone().lerp(end, 0.5).setY(Math.max(start.y, end.y) + 0.34), end.clone().setY(end.y + 0.26)];
    const trace = tube(resources, `water-route-${index}`, path, 0.04, resources.material("waterTrace", LAB_COLORS.route, { emissive: LAB_COLORS.route, emissiveIntensity: 0.64, transparent: true, opacity: 0.9 }), scene);
    trace.visible = false;
    // Water paths are stateful: the selected/traversed edge may change color and
    // opacity independently of its neighbors, so each path owns its material.
    const linkMaterial = resources.freshMaterial(LAB_COLORS.cyanDeep, { emissive: LAB_COLORS.cyanDeep, emissiveIntensity: 0.18, transparent: true, opacity: 0.54 });
    tube(resources, `water-link-${index}`, path, 0.065, linkMaterial, scene);
    const midpoint = path[1];
    const processName =
      connection.from === "pond" && connection.to === "air"
        ? "evaporation"
        : connection.from === "air" && connection.to === "cloud"
          ? "condensation"
          : connection.from === "cloud" && connection.to === "hillside"
            ? "rain"
            : connection.from === "hillside" && connection.to === "pond"
              ? "runoff"
              : connection.from === "hillside" && connection.to === "soil"
                ? "infiltration"
                : connection.from === "soil" && connection.to === "aquifer"
                  ? "storage"
                  : null;
    const pathLabel = processName
      ? label(resources, processName, scene, midpoint.clone().setY(midpoint.y + 0.26), {
          fill: "rgba(16, 143, 169, .9)",
          scale: processName.length > 9 ? 0.5 : 0.58,
        })
      : null;
    if (!pathLabel) return;
    build.links.push({ connection, material: linkMaterial, barrier: new THREE.Group(), label: pathLabel, closedLabel: null, trace });
  });
}

export function buildDioramaScene(context: SceneBuildContext): DioramaBuild {
  const stationById = stationPositions(context.definition);
  const stationMarkers = new Map<string, THREE.Group>();
  const build: DioramaBuild = {
    stationById,
    stationMarkers,
    links: [],
    waterMarker: null,
    waterMarkerLabel: null,
    packetMarker: null,
    packetMarkerLabel: null,
  };

  if (context.worldId === "watershed") addWatershed(context, stationById, build);
  else addNetwork(context, stationById, build);
  context.definition.stations.forEach((station) => {
    const position = stationById.get(station.id);
    if (position) addStationMarker(context, station, position, stationMarkers);
  });
  if (context.worldId === "watershed") addWatershedLinks(context, stationById, build);
  return build;
}
