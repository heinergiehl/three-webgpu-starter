import "./style.css";
import * as THREE from "three/webgpu"; // WebGPU build of Three
// If this import fails in your env, see the “Import gotchas” notes below.

async function makeRenderer(canvas: HTMLCanvasElement) {
  // Try WebGPU renderer first (it’s async to init)
  if ("gpu" in navigator) {
    const renderer = new (THREE as any).WebGPURenderer({
      canvas,
      antialias: true,
    });
    await renderer.init(); // WebGPU needs async init
    return renderer as THREE.WebGPURenderer; // type-compatible surface (we just render)
  }

}

(async () => {
  // Canvas
  const canvas = document.getElementById("app") as HTMLCanvasElement;

  // Renderer
  const renderer = await makeRenderer(canvas);
  if(!renderer) {
    document.body.innerHTML = '<h1 style="color:white;">WebGPU not supported in this browser.</h1>';
    return;
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(devicePixelRatio);

  // Scene + camera
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111318);
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    1,
    5
  );
  camera.position.set(0,
    0, 4);

  // Resize
  window.addEventListener("resize", () => {
    const w = window.innerWidth,
      h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  // Mesh
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x6aa3ff,
    metalness: 0.2,
    roughness: 0.3,
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  // Light
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(3, 5, 2);
  scene.add(dir);

  // Animate
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    mesh.rotation.x = t * 0.6;
    mesh.rotation.y = t * 1.0;
    renderer.renderAsync(scene, camera);
  });
})();
