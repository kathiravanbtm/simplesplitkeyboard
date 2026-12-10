import * as THREE from "three";
import { STLLoader } from "../vendor/three/0.160.0/STLLoader.js";
import { OrbitControls } from "../vendor/three/0.160.0/OrbitControls.js";

function round(value) {
  return Math.round(value * 100) / 100;
}

export function createScene({ stage, file, onLoaded, onError }) {
  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let geometry = null;
  let material = null;
  let observer = null;
  let initialView = null;
  let disposed = false;

  function render() {
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function resize() {
    if (!renderer || !camera) {
      return;
    }
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) {
      return;
    }
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }

  function reset() {
    if (!camera || !controls || !initialView) {
      return;
    }
    camera.position.copy(initialView.position);
    camera.up.copy(initialView.up);
    controls.target.copy(initialView.target);
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }

  function setView(view) {
    if (!camera || !controls || !initialView) {
      return;
    }

    const orientations = {
      top: {
        direction: new THREE.Vector3(0, 1, 0),
        up: new THREE.Vector3(0, 0, -1),
      },
      bottom: {
        direction: new THREE.Vector3(0, -1, 0),
        up: new THREE.Vector3(0, 0, 1),
      },
      left: {
        direction: new THREE.Vector3(-1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
      },
      right: {
        direction: new THREE.Vector3(1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
      },
      front: {
        direction: new THREE.Vector3(0, 0, 1),
        up: new THREE.Vector3(0, 1, 0),
      },
      back: {
        direction: new THREE.Vector3(0, 0, -1),
        up: new THREE.Vector3(0, 1, 0),
      },
    };
    const orientation = orientations[view];
    if (!orientation) {
      return;
    }

    camera.position
      .copy(initialView.target)
      .addScaledVector(orientation.direction, initialView.position.distanceTo(initialView.target));
    camera.up.copy(orientation.up);
    controls.target.copy(initialView.target);
    camera.lookAt(controls.target);
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }

  function fail(message) {
    if (!disposed) {
      onError(message);
    }
  }

  function draw(loadedGeometry) {
    if (disposed) {
      loadedGeometry.dispose?.();
      return;
    }

    try {
      geometry = loadedGeometry;
      const normals = geometry.getAttribute("normal");
      let recalculateNormals = !normals;
      if (normals) {
        for (let index = 0; index < normals.count; index += 1) {
          const x = normals.getX(index);
          const y = normals.getY(index);
          const z = normals.getZ(index);
          if (
            !Number.isFinite(x) ||
            !Number.isFinite(y) ||
            !Number.isFinite(z) ||
            x * x + y * y + z * z === 0
          ) {
            recalculateNormals = true;
            break;
          }
        }
      }
      if (recalculateNormals) {
        geometry.computeVertexNormals();
      }
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      geometry.center();

      const box = geometry.boundingBox;
      const size = new THREE.Vector3();
      box.getSize(size);
      const radius = Math.max(geometry.boundingSphere.radius, 0.001);

      scene = new THREE.Scene();
      scene.background = null;

      const ambient = new THREE.HemisphereLight(0xffffff, 0x4a4f54, 2.2);
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(1, 1.4, 1);
      scene.add(ambient, key);

      material = new THREE.MeshStandardMaterial({
        color: 0x9aa0a6,
        roughness: 0.85,
        metalness: 0,
        side: THREE.DoubleSide,
      });
      scene.add(new THREE.Mesh(geometry, material));

      camera = new THREE.PerspectiveCamera(45, 1, radius / 100, radius * 100);
      const vertical = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov) / 2);
      camera.position.set(vertical * 0.62, vertical * 0.48, vertical * 0.78);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "viewer-canvas";
      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.setAttribute("aria-label", `3D preview of ${file.label}`);
      stage.replaceChildren(renderer.domElement);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = false;
      controls.addEventListener("change", render);

      const width = stage.clientWidth || 640;
      const height = stage.clientHeight || 420;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      initialView = {
        position: camera.position.clone(),
        up: camera.up.clone(),
        target: controls.target.clone(),
      };

      observer = new ResizeObserver(resize);
      observer.observe(stage);

      onLoaded({
        x: round(size.x),
        y: round(size.y),
        z: round(size.z),
      });
      render();
    } catch (error) {
      console.error(error);
      fail(
        "The preview could not start. The browser may not support WebGL, or the file could not be drawn.",
      );
    }
  }

  const loader = new STLLoader();
  loader.load(
    file.url,
    (loadedGeometry) => {
      draw(loadedGeometry);
    },
    undefined,
    (error) => {
      console.error(error);
      fail(
        "The preview could not load. The file may be on another site that blocks downloads or needs a login.",
      );
    },
  );

  return {
    reset,
    setView,
    destroy() {
      disposed = true;
      observer?.disconnect();
      controls?.dispose();
      geometry?.dispose?.();
      material?.dispose?.();
      renderer?.dispose?.();
      renderer?.forceContextLoss?.();
    },
  };
}
