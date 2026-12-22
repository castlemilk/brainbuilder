import { InstancedMesh, Mesh, type Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type ModelSpec = { parts: readonly string[]; triangles: number };
type PackSpec = { name: string; maxBytes: number; models: Record<string, ModelSpec> };

/** One pack per level or theme. All coordinates in a prefab are local to its
 * named root. Only static vertex-painted meshes with rigid parts are accepted. */
export function artPack<S extends PackSpec>(manifest: S, url: string) {
  type Key = keyof S["models"] & string;
  return async (signal: AbortSignal) => {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`${manifest.name} art returned HTTP ${response.status}`);
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > manifest.maxBytes) throw new Error(`${manifest.name} exceeds its byte budget`);
    const { scene } = await new GLTFLoader().parseAsync(bytes, "");
    signal.throwIfAborted?.();
    const templates = new Map<Key, Object3D>();
    for (const [name, model] of Object.entries(manifest.models)) {
      const root = scene.children.find(child => child.name === name);
      if (!root) throw new Error(`Missing model ${name}`);
      for (const part of model.parts) {
        if (!root.getObjectByName(part)) throw new Error(`Missing part ${name}/${part}`);
      }
      templates.set(name as Key, root);
    }
    // Source meshes never enter the renderer. A caller can recolour, remove or
    // dispose any instance without invalidating a surviving tower or its twin.
    return function instantiate(key: Key) {
      const root = templates.get(key)!.clone();
      root.position.set(0, 0, 0);
      root.traverse(child => {
        if (!(child instanceof Mesh)) return;
        child.geometry = child.geometry.clone();
        child.material = Array.isArray(child.material)
          ? child.material.map(m => m.clone()) : child.material.clone();
        child.castShadow = child.receiveShadow = true;
      });
      return root;
    };
  };
}

/** Scene-owned resources only. The art contract excludes external textures. */
export function disposeObject(root: Object3D) {
  root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    child.geometry.dispose();
    for (const material of [child.material].flat()) material.dispose();
    if (child instanceof InstancedMesh) child.dispose();
  });
  root.removeFromParent();
}
