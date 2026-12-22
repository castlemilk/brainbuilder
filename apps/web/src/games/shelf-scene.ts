import {
  CircleGeometry, DirectionalLight, Group, HemisphereLight, LatheGeometry, Mesh,
  MeshPhongMaterial, OrthographicCamera, Scene, SRGBColorSpace, Texture, TorusGeometry,
  Vector2, WebGLRenderer,
} from "three";

// Same framing as the unwrapped prints. All three cans share geometry and lighting.
export function createShelfScene(canvas: HTMLCanvasElement, ready: () => void, failed: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4.1, 4.1, 2, -2, .1, 50);
  camera.position.set(0, 1.9, 16);
  camera.lookAt(0, 0, 0);
  const key = new DirectionalLight(0xfff6e8, 2.1);
  key.position.set(-5, 4, 6);
  const rim = new DirectionalLight(0xfffbed, 1.55);
  rim.position.set(5, 1, -3);
  scene.add(key, rim, new HemisphereLight(0xfffaff, 0xffebdc, 1.9));

  const levels = [[.8,-1.78],[.86,-1.73],[.94,-1.63],[.955,-1.56],[.955,1.42],
    [.94,1.52],[.85,1.67],[.82,1.74],[.82,1.78]];
  const body = new LatheGeometry(levels.map(([r, y]) => new Vector2(r,y)), 80, -Math.PI);
  // LatheGeometry spaces texture rows by vertex index. Print at actual physical height.
  const uv = body.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, (levels[i % levels.length][1] + 1.78) / 3.56);
  const ring = new TorusGeometry(.82, .045, 10, 72);
  const lid = new CircleGeometry(.82, 72);
  const metal = new MeshPhongMaterial({ color: 0xbbb6ac, specular: 0xffffff, shininess: 42 });
  const packs = [-1, 0, 1].map(position => {
    const pack = new Group();
    pack.position.x = position * 8.2 / 3;
    const paint = new MeshPhongMaterial({ specular: 0x45403c, shininess: 38 });
    pack.add(new Mesh(body, paint));
    for (const y of [-1.78, 1.78]) {
      const edge = new Mesh(ring, metal);
      edge.rotation.x = Math.PI / 2;
      edge.position.y = y;
      pack.add(edge);
    }
    const top = new Mesh(lid, metal);
    top.position.y = 1.78;
    top.rotation.x = -Math.PI / 2;
    const tab = new Mesh(ring, metal);
    tab.rotation.x = -Math.PI / 2;
    tab.position.set(0, 1.81, .12);
    tab.scale.set(.17, .34, 1);
    pack.add(top, tab);
    scene.add(pack);
    return { pack, paint, print: "" };
  });
  let disposed = false, frame = 0, angle = 0, revision = 0;
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    if (!canvas.clientWidth || disposed) return;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function turn(side: boolean, reduced: boolean, nudge = 0) {
    cancelAnimationFrame(frame);
    const start = angle, end = side ? 1.22 : 0;
    const then = performance.now();
    function update(time: number) {
      if (disposed) return;
      const t = reduced ? 1 : Math.min(1, Math.max(0, time - then) / 360);
      angle = end + (start - end) * (1 - t) ** 3;
      packs.forEach(({ pack }, i) => { pack.rotation.y = angle + (i === 1 ? nudge * Math.sin(t * Math.PI) : 0); });
      draw();
      if (t < 1) frame = requestAnimationFrame(update);
    }
    update(then);
  }

  async function print(container: HTMLElement, reduced: boolean) {
    const current = ++revision;
    const labels = Array.from(container.querySelectorAll("svg"));
    try {
      const changes = await Promise.all(labels.map(async (label, i) => {
        const source = label.outerHTML;
        if (packs[i].print === source) return;
        const image = new Image();
        image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
        await image.decode();
        return { source, image, i };
      }));
      if (disposed || current !== revision) return;
      for (const change of changes) {
        if (!change) continue;
        const { source, image, i } = change;
        const can = packs[i];
        can.print = source;
        const texture = new Texture(image);
        texture.colorSpace = SRGBColorSpace;
        texture.needsUpdate = true;
        can.paint.map?.dispose();
        can.paint.map = texture;
        can.paint.needsUpdate = true;
      }
      turn(false, reduced, .22);
      ready();
    } catch {
      if (!disposed && current === revision) failed();
    }
  }

  return { print, turn, dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    for (const { paint } of packs) { paint.map?.dispose(); paint.dispose(); }
    for (const resource of [metal, body, lid, ring, renderer]) resource.dispose();
  } };
}
