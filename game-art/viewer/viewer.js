import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const $ = selector => document.querySelector(selector);
const canvas = $("main canvas");
const params = new URLSearchParams(location.search);
const slug = /^[a-z0-9-]+$/;
const pack = params.get("pack") ?? "fort";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
for (const link of document.querySelectorAll(".packs a")) {
  if (new URL(link.href).searchParams.get("pack") === pack) link.setAttribute("aria-current", "page");
}

// Sample each pose from its rest transform so pausing and resetting don't accumulate drift.
function previewMotion(key, root, pivot, height) {
  const rotor = root.getObjectByName("sails") ?? root.getObjectByName("vortex");
  if (rotor) {
    const rest = rotor.rotation.z;
    const rate = rotor.name === "sails" ? -.54 : .84;
    return t => { rotor.rotation.z = rest + t * rate; };
  }
  const crystal = root.getObjectByName(key + "-crystal");
  if (crystal) {
    const y = crystal.position.y, angle = crystal.rotation.y;
    return t => {
      crystal.rotation.y = angle + t * .9;
      crystal.position.y = y + Math.sin(t * 2.4) * .055;
    };
  }
  const eyes = root.getObjectByName(key + "-eyes");
  const crest = root.getObjectByName(key + "-crest");
  if (!eyes || !crest) return null;
  const scale = pivot.scale.x, open = eyes.scale.y, angle = crest.rotation.z;
  const pulse = x => Math.max(0, 1 - x * x) ** 2;
  return t => {
    const phase = (t / 1.9) % 1;
    const flight = T.MathUtils.clamp((phase - .22) / .31, 0, 1);
    const lift = 4 * flight * (1 - flight);
    const squash = pulse((phase - .15) / .07) + pulse((phase - .59) / .06);
    const stretch = 1 - .12 * squash + .06 * pulse((phase - .26) / .05);
    // Compress about the base, keeping volume and feet at ground level between hops.
    const width = scale / Math.sqrt(stretch);
    pivot.scale.set(width, scale * stretch, width);
    pivot.position.y = height * ((stretch - 1) / 2 + lift * .12);
    eyes.scale.y = open * (1 - .92 * pulse((t % 3.8 - 1.45) / .12));
    crest.rotation.z = angle + .095 * Math.sin(phase * Math.PI * 4);
  };
}

async function loadPack() {
  if (!slug.test(pack)) throw new Error("Invalid pack name.");
  const base = new URL("../" + pack + "/", location.href);
  const response = await fetch(new URL("pack.json", base));
  if (!response.ok) throw new Error("Could not find the " + pack + " pack.");
  const manifest = await response.json();
  const glb = new URL(pack + ".glb", base).href;
  const manager = new T.LoadingManager();
  manager.setURLModifier(url => {
    if (url === glb || /^(blob:|data:)/.test(url)) return url;
    throw new Error("Pack models must be self-contained GLBs.");
  });
  const { scene } = await new GLTFLoader(manager).loadAsync(glb);
  $("#pack").textContent = manifest.name;
  return Object.entries(manifest.models).map(([key, { label }]) => {
    const source = scene.getObjectByName(key);
    if (!slug.test(key) || !source) throw new Error("Missing or invalid model root: " + key);
    const root = source.clone();
    root.position.set(0, 0, 0);
    let triangles = 0, meshes = 0;
    root.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = node.receiveShadow = true;
      meshes++;
      const elements = node.geometry.index ?? node.geometry.attributes.position;
      triangles += elements.count / 3 * (node.isInstancedMesh ? node.count : 1);
    });
    const bounds = new T.Box3().setFromObject(root, true);
    if (bounds.isEmpty()) throw new Error("Empty model: " + key);
    // Keep imported transforms intact. Centre the turntable, then normalise its scale.
    root.position.sub(bounds.getCenter(new T.Vector3()));
    const size = bounds.getSize(new T.Vector3());
    const scale = 2 / Math.max(size.y, Math.hypot(size.x, size.z));
    const pivot = new T.Group();
    pivot.add(root);
    pivot.scale.setScalar(scale);
    size.multiplyScalar(scale);
    const motion = previewMotion(key, root, pivot, size.y);
    return { key, label, pivot, size, triangles, meshes, motion };
  });
}

function contactShadow() {
  const image = document.createElement("canvas");
  image.width = image.height = 128;
  const ctx = image.getContext("2d");
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#040b16a8");
  fade.addColorStop(.6, "#040b1644");
  fade.addColorStop(1, "#040b1600");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(image), transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

function view(models) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 30);
  if (pack === "jellies") camera.position.set(2.5, 1.9, 8);
  else camera.position.set(3.8, 3.4, 8);
  const elevation = Math.asin(camera.position.y / camera.position.length());
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minZoom = .45;
  controls.maxZoom = 8;
  controls.maxPolarAngle = Math.PI * .49;
  controls.autoRotateSpeed = 2.5;
  controls.saveState();

  // Match the warm sun, soft sky and backlight used in Factor fort.
  const sun = new T.DirectionalLight(0xffecd1, 2.28);
  sun.position.set(-8, 15, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 14, far: 24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .003;
  sun.shadow.bias = -.00018;
  sun.shadow.radius = 3;
  const rim = new T.DirectionalLight(0xffdfb9, .76);
  rim.position.set(5, 6, -11);
  const floor = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: .33 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const contact = contactShadow();
  const stage = new T.Group();
  scene.add(stage, sun, rim, new T.HemisphereLight(0xe0f6ff, 0xffc7a2, 1.65), floor, contact);

  let current, wire = false, animate = !reduced.matches, time = 0;
  const lines = new T.MeshBasicMaterial({ color: 0xb5eee4, wireframe: true });
  function draw() {
    renderer.render(scene, camera);
  }
  function fit(width, height) {
    if (!width || !height) return;
    const { x, y, z } = current.size;
    const aspect = width / height;
    const radius = Math.hypot(x, z) / 2;
    // Leave room for all azimuths as the camera orbits.
    const vertical = .5 * y * Math.cos(elevation) + radius * Math.sin(elevation);
    const extent = Math.max(vertical * (pack === "jellies" ? 1.18 : 1.025), radius * 1.12 / aspect);
    Object.assign(camera, { left: -extent * aspect, right: extent * aspect, top: extent, bottom: -extent });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  function mount(model) {
    current = model;
    stage.clear().add(model.pivot);
    const { x, y, z } = model.size;
    floor.position.y = -y / 2 - .002;
    contact.position.y = -y / 2;
    contact.scale.set(1.6 * x, 1.6 * z, 1);
  }

  // Reuse this one WebGL context for the contact sheet and the live view.
  for (const model of models) {
    mount(model);
    const thumb = document.createElement("canvas");
    thumb.width = 200;
    thumb.height = 144;
    fit(thumb.width, thumb.height);
    thumb.getContext("2d").drawImage(canvas, 0, 0);
    const button = document.createElement("button");
    const label = document.createElement("span");
    label.textContent = model.label;
    button.append(thumb, label);
    button.title = model.label;
    button.setAttribute("aria-label", model.label);
    button.onclick = () => select(model);
    $("footer nav").append(button);
    model.button = button;
  }

  const resize = () => fit(canvas.clientWidth, canvas.clientHeight);
  const reset = () => {
    time = 0;
    controls.autoRotate = false;
    current.motion?.(0);
    controls.reset();
    updatePlayback();
    draw();
  };
  function select(model) {
    mount(model);
    for (const item of models) item.button.setAttribute("aria-current", String(item === model));
    $("#model").textContent = model.label;
    canvas.setAttribute("aria-label", model.label + " 3D model");
    document.title = model.label + " · " + $("#pack").textContent;
    $("#stats").textContent = model.meshes + (model.meshes === 1 ? " mesh" : " meshes") +
      " · " + model.triangles.toLocaleString() + " triangles";
    params.set("pack", pack);
    params.set("model", model.key);
    history.replaceState(null, "", "?" + params);
    reset();
    resize();
  }
  function updatePlayback() {
    const playing = animate && !!current.motion;
    $("#spin").setAttribute("aria-pressed", String(controls.autoRotate));
    $("#animation").hidden = !current.motion;
    $("#animation").setAttribute("aria-pressed", String(playing));
    let last = performance.now();
    renderer.setAnimationLoop(playing || controls.autoRotate ? now => {
      const dt = T.MathUtils.clamp((now - last) / 1000, 0, .05);
      last = now;
      if (playing) {
        time += dt;
        current.motion(time);
      }
      if (controls.autoRotate) controls.update(dt);
      draw();
    } : null);
  }
  $("#spin").onclick = () => {
    controls.autoRotate = !controls.autoRotate;
    updatePlayback();
  };
  $("#animation").onclick = () => {
    animate = !animate;
    updatePlayback();
  };
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    animate = controls.autoRotate = false;
    updatePlayback();
  });
  $("#reset").onclick = reset;
  canvas.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    switch (event.key) {
      case "ArrowLeft": controls.rotateLeft(.12); break;
      case "ArrowRight": controls.rotateLeft(-.12); break;
      case "ArrowUp": controls.rotateUp(.12); break;
      case "ArrowDown": controls.rotateUp(-.12); break;
      case "+": case "=": controls.dollyIn(.9); break;
      case "-": controls.dollyOut(.9); break;
      case "Home": reset(); break;
      default: return;
    }
    event.preventDefault();
  });
  $("#wire").onclick = () => {
    wire = !wire;
    $("#wire").setAttribute("aria-pressed", String(wire));
    scene.overrideMaterial = wire ? lines : null;
    floor.visible = contact.visible = !wire;
    draw();
  };
  controls.addEventListener("change", () => {
    if (!controls.autoRotate && !(animate && current.motion)) draw();
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  select(models.find(m => m.key === params.get("model")) ?? models[0]);
  new ResizeObserver(resize).observe(canvas);
  $("fieldset").disabled = false;
  $("#message").hidden = true;
}

loadPack().then(view).catch(error => {
  $("#message").textContent = "Viewer unavailable. " + error.message;
  console.error(error);
});
