// Interactive viewer for the Open Megarocket scene (models/open-megarocket.glb).
// The GLB comes from SolidCraft: metres, Y up, one named node per body.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const stage = document.getElementById("viewer");
const status = document.getElementById("viewer-status");
// GLTFLoader turns spaces in node names into underscores.
const GROUND = new Set(["Tower", "Chopsticks", "Chopstick_arm_+Y", "Chopstick_arm_-Y",
                        "Ship_QD_arm", "Launch_mount", "Pad"]);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function fail(message) {
  stage.classList.add("no-webgl");
  status.textContent = message;
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch {
  fail("3D view unavailable on this device");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-80, 160, 120);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xd8d6d0, 0.6));

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 5000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 15;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.5;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  const home = { target: new THREE.Vector3(), position: new THREE.Vector3() };
  function frame(object) {
    const box = new THREE.Box3();
    object.updateMatrixWorld(true);
    object.traverseVisible((o) => { if (o.isMesh) box.expandByObject(o); });
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const fit = size.y / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    home.target.copy(centre);
    home.position.copy(centre).add(new THREE.Vector3(-0.62, 0.18, 0.78).normalize().multiplyScalar(fit * 1.22));
    camera.position.copy(home.position);
    controls.target.copy(home.target);
    controls.update();
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  let model;
  new GLTFLoader().load(
    "models/open-megarocket.glb",
    (gltf) => {
      model = gltf.scene;
      model.traverse((o) => {
        if (o.isMesh && o.material) {
          o.material.side = THREE.DoubleSide;
          if (o.name === "Pad" || o.parent?.name === "Pad") o.material.envMapIntensity = 0.3;
          o.userData.ground = GROUND.has(o.name) || GROUND.has(o.parent?.name);
        }
      });
      scene.add(model);
      frame(model);
      status.hidden = true;
    },
    (e) => {
      if (e.total) status.textContent = `Loading 3D model… ${Math.round((e.loaded / e.total) * 100)}%`;
    },
    () => fail("Couldn't load the 3D model"),
  );

  function show(which) {
    if (!model) return;
    model.traverse((o) => {
      if (GROUND.has(o.name)) o.visible = which === "all";
    });
    frame(model);
    controls.autoRotate = false;
  }

  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      show(btn.dataset.show);
    });
  });
  document.getElementById("reset-view").addEventListener("click", () => {
    if (model) frame(model);
  });

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });
}
