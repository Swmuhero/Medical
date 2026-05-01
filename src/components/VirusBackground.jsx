import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const CORONA_MODEL_PATH = new URL("../assets/models/corona-virus.glb", import.meta.url).href;
const MATCAP_URLS = [
  new URL("../matcap/mat-1.png", import.meta.url).href,
  new URL("../matcap/mat-2.png", import.meta.url).href,
  new URL("../matcap/mat-3.png", import.meta.url).href,
  new URL("../matcap/mat-4.png", import.meta.url).href,
  new URL("../matcap/mat-5.png", import.meta.url).href,
  new URL("../matcap/mat-6.png", import.meta.url).href,
  new URL("../matcap/mat-7.png", import.meta.url).href,
  new URL("../matcap/mat-8.png", import.meta.url).href,
  new URL("../matcap/mat-9.png", import.meta.url).href,
  new URL("../matcap/mat-10.png", import.meta.url).href,
  new URL("../matcap/mat-11.png", import.meta.url).href,
  new URL("../matcap/mat-12.png", import.meta.url).href,
  new URL("../matcap/mat-13.png", import.meta.url).href,
  new URL("../matcap/mat-14.png", import.meta.url).href,
  new URL("../matcap/mat-15.png", import.meta.url).href,
  new URL("../matcap/mat-16.png", import.meta.url).href,
  new URL("../matcap/mat-17.png", import.meta.url).href,
  new URL("../matcap/mat-18.png", import.meta.url).href,
  new URL("../matcap/mat-19.png", import.meta.url).href,
  new URL("../matcap/mat-20.png", import.meta.url).href,
  new URL("../matcap/sample.png", import.meta.url).href
];
const PAGE_MATCAP_INDEX = {
  "home-page": 0,
  "about-page": 2,
  "members-page": 6,
  "mentor-page": 9,
  "contact-page": 12,
  "designers-page": 15,
  "concept-page": 18,
  "thankyou-page": 20
};
const matcapTextureCache = new Map();

function normalizeMatcapIndex(index) {
  const total = MATCAP_URLS.length;
  const numericIndex = Number.isFinite(index) ? index : 0;

  return ((numericIndex % total) + total) % total;
}

function getMatcapUrl(index) {
  return MATCAP_URLS[normalizeMatcapIndex(index)];
}

function loadMatcapTexture(index, onLoad) {
  const path = getMatcapUrl(index);

  if (matcapTextureCache.has(path)) {
    onLoad(matcapTextureCache.get(path));
    return;
  }

  const loader = loadMatcapTexture.loader || new THREE.TextureLoader();
  loadMatcapTexture.loader = loader;

  loader.load(
    path,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      matcapTextureCache.set(path, texture);
      onLoad(texture);
    },
    undefined,
    () => {
      console.warn(`Could not load matcap texture: ${path}`);
    }
  );
}

function getVirusPalette(pageClass) {
  const palettes = {
    "home-page": {
      core: 0x60a5fa,
      shell: 0x93c5fd,
      bump: 0x38bdf8,
      spike: 0xa2d64e,
      glow: 0x2563eb,
      particle: 0x93c5fd
    },
    "about-page": {
      core: 0x14b8a6,
      shell: 0x5eead4,
      bump: 0x2dd4bf,
      spike: 0x67e8f9,
      glow: 0x0f766e,
      particle: 0x99f6e4
    },
    "members-page": {
      core: 0xf472b6,
      shell: 0xfbcfe8,
      bump: 0xfb7185,
      spike: 0xf9a8d4,
      glow: 0xbe185d,
      particle: 0xfbcfe8
    },
    "mentor-page": {
      core: 0xf59e0b,
      shell: 0xfde68a,
      bump: 0xf97316,
      spike: 0xfde68a,
      glow: 0xb45309,
      particle: 0xfef3c7
    },
    "contact-page": {
      core: 0x22c55e,
      shell: 0xbbf7d0,
      bump: 0x4ade80,
      spike: 0xbbf7d0,
      glow: 0x15803d,
      particle: 0xdcfce7
    },
    "designers-page": {
      core: 0x8b5cf6,
      shell: 0xc4b5fd,
      bump: 0xa78bfa,
      spike: 0xc4b5fd,
      glow: 0x6d28d9,
      particle: 0xddd6fe
    },
    "concept-page": {
      core: 0xef4444,
      shell: 0xfca5a5,
      bump: 0xf87171,
      spike: 0xfca5a5,
      glow: 0xb91c1c,
      particle: 0xfee2e2
    },
    "thankyou-page": {
      core: 0x06b6d4,
      shell: 0xa5f3fc,
      bump: 0x22d3ee,
      spike: 0xa5f3fc,
      glow: 0x0e7490,
      particle: 0xcffafe
    }
  };

  return palettes[pageClass] || palettes["home-page"];
}

function pointOnSphere(index, total) {
  const offset = 2 / total;
  const increment = Math.PI * (3 - Math.sqrt(5));
  const y = index * offset - 1 + offset / 2;
  const radius = Math.sqrt(1 - y * y);
  const phi = index * increment;

  return new THREE.Vector3(Math.cos(phi) * radius, y, Math.sin(phi) * radius).normalize();
}

function addSurfaceBumps(group, bumpMaterial) {
  const bumpGeometry = new THREE.SphereGeometry(0.075, 12, 12);

  for (let index = 0; index < 110; index += 1) {
    const direction = pointOnSphere(index + 9, 110);
    const bump = new THREE.Mesh(bumpGeometry, bumpMaterial);
    const size = 0.65 + Math.random() * 0.75;

    bump.scale.setScalar(size);
    bump.position.copy(direction.multiplyScalar(1.42 + Math.random() * 0.06));
    group.add(bump);
  }
}

function createProceduralVirusFallback(createMatcapMaterial, palette) {
  const group = new THREE.Group();
  const coreMaterial = createMatcapMaterial({
    color: palette.core,
    flatShading: true,
    transparent: true,
    opacity: 0.94
  });
  const shellMaterial = createMatcapMaterial({
    color: palette.shell,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide
  });
  const spikeMaterial = createMatcapMaterial({
    color: palette.spike,
    transparent: true,
    opacity: 0.96
  });
  const bumpMaterial = createMatcapMaterial({
    color: palette.bump,
    transparent: true,
    opacity: 0.86
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 4), coreMaterial);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.48, 48, 48), shellMaterial);
  const spikeGeometry = new THREE.CylinderGeometry(0.055, 0.12, 0.56, 18);
  const neckGeometry = new THREE.CylinderGeometry(0.06, 0.075, 0.16, 18);
  const tipGeometry = new THREE.SphereGeometry(0.17, 24, 24);
  const spikeCount = 76;

  group.add(core, shell);
  addSurfaceBumps(group, bumpMaterial);

  for (let index = 0; index < spikeCount; index += 1) {
    const direction = pointOnSphere(index, spikeCount);
    const spike = new THREE.Group();
    const stem = new THREE.Mesh(spikeGeometry, spikeMaterial);
    const neck = new THREE.Mesh(neckGeometry, spikeMaterial);
    const tip = new THREE.Mesh(tipGeometry, spikeMaterial);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 20), spikeMaterial);

    stem.position.y = 0.3;
    neck.position.y = 0.66;
    tip.position.y = 0.82;
    crown.position.y = 0.84;
    crown.rotation.x = Math.PI / 2;
    spike.add(stem, neck, tip, crown);

    spike.position.copy(direction.clone().multiplyScalar(1.32));
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    group.add(spike);
  }

  return group;
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();

    if (Array.isArray(child.material)) {
      child.material.forEach((material) => material.dispose());
    } else if (child.material) {
      child.material.dispose();
    }
  });
}

function normalizeCoronaModel(model, targetSize) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxAxis = Math.max(size.x, size.y, size.z);

  if (!maxAxis) return;

  const scale = targetSize / maxAxis;
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
}

function styleCoronaModel(model, createMatcapMaterial, palette) {
  const modelMaterials = [
    createMatcapMaterial({ color: palette.core, transparent: true, opacity: 0.98, side: THREE.DoubleSide }),
    createMatcapMaterial({ color: palette.spike, transparent: true, opacity: 0.98, side: THREE.DoubleSide }),
    createMatcapMaterial({ color: palette.bump, transparent: true, opacity: 0.95, side: THREE.DoubleSide }),
    createMatcapMaterial({ color: palette.shell, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  ];
  let meshIndex = 0;

  model.traverse((child) => {
    if (!child.isMesh) return;

    child.material = modelMaterials[meshIndex % modelMaterials.length];
    child.frustumCulled = false;

    if (!child.geometry.attributes.normal) {
      child.geometry.computeVertexNormals();
    }

    meshIndex += 1;
  });
}

function loadCoronaModel(modelGroup, fallbackModel, createMatcapMaterial, palette, statusElement) {
  const loader = new GLTFLoader();

  loader.load(
    CORONA_MODEL_PATH,
    (gltf) => {
      const model = gltf.scene;

      styleCoronaModel(model, createMatcapMaterial, palette);
      normalizeCoronaModel(model, 3.35);
      model.rotation.set(0.08, -0.22, 0.03);
      model.name = "corona-virus-model";

      modelGroup.remove(fallbackModel);
      disposeObject(fallbackModel);
      modelGroup.add(model);
      statusElement.dataset.modelStatus = "loaded";
    },
    undefined,
    (error) => {
      statusElement.dataset.modelStatus = "fallback";
      console.warn("Could not load corona virus model, using fallback.", error);
    }
  );
}

function createCoronaEffects(modelGroup, palette) {
  const group = new THREE.Group();
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: palette.glow,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.92, 64, 64), haloMaterial);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: palette.particle,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const rings = [
    new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.01, 12, 120), ringMaterial.clone()),
    new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.008, 12, 128), ringMaterial.clone())
  ];

  rings[0].rotation.set(Math.PI / 2.4, 0.2, 0.45);
  rings[1].rotation.set(Math.PI / 1.9, -0.35, -0.4);
  group.add(halo, ...rings);
  modelGroup.add(group);

  return { group, halo, rings };
}

function createCoronaParticleField(scene, palette) {
  const particleMaterial = new THREE.PointsMaterial({
    color: palette.particle,
    size: 0.035,
    transparent: true,
    opacity: 0.58,
    depthWrite: false
  });
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = [];

  for (let index = 0; index < 220; index += 1) {
    const radius = 2.4 + Math.random() * 4.8;
    const direction = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();

    particlePositions.push(direction.x * radius, direction.y * radius, direction.z * radius);
  }

  particleGeometry.setAttribute("position", new THREE.Float32BufferAttribute(particlePositions, 3));

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  return particles;
}

export default function VirusBackground({ pageClass }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const palette = getVirusPalette(pageClass);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const clock = new THREE.Clock();
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    let animationFrame = 0;
    let activeMatcapTexture = null;
    const matcapMaterials = [];

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const createMatcapMaterial = (settings) => {
      const material = new THREE.MeshMatcapMaterial({
        matcap: activeMatcapTexture,
        ...settings
      });
      matcapMaterials.push(material);
      return material;
    };

    const fallbackModel = createProceduralVirusFallback(createMatcapMaterial, palette);
    const effects = createCoronaEffects(modelGroup, palette);
    const particleSystem = createCoronaParticleField(scene, palette);

    modelGroup.add(fallbackModel);
    mount.dataset.modelStatus = "loading";
    loadCoronaModel(modelGroup, fallbackModel, createMatcapMaterial, palette, mount);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    camera.position.set(0, 0, 6.4);
    modelGroup.position.set(0, 0, 0);

    const resize = () => {
      const width = mount.clientWidth || 360;
      const height = mount.clientHeight || width;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      modelGroup.scale.setScalar(window.innerWidth < 760 ? 0.78 : 1);
    };

    const animate = () => {
      animationFrame = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      modelGroup.rotation.y += 0.0038;
      modelGroup.rotation.x = Math.sin(elapsed * 0.72) * 0.15;
      modelGroup.rotation.z = Math.sin(elapsed * 0.4) * 0.055;
      modelGroup.position.y = Math.sin(elapsed * 0.92) * 0.1;

      effects.group.rotation.y -= 0.0018;
      effects.rings.forEach((ring, index) => {
        ring.rotation.z += 0.002 + index * 0.0008;
        ring.material.opacity = 0.14 + Math.sin(elapsed * 1.3 + index) * 0.045;
      });
      effects.halo.material.opacity = 0.055 + Math.sin(elapsed * 1.4) * 0.018;
      particleSystem.rotation.y -= 0.0009;
      particleSystem.rotation.x = Math.sin(elapsed * 0.28) * 0.08;

      renderer.render(scene, camera);
    };

    const applyMatcap = (index) => {
      loadMatcapTexture(index, (texture) => {
        activeMatcapTexture = texture;
        matcapMaterials.forEach((material) => {
          material.matcap = texture;
          material.needsUpdate = true;
        });
      });
    };

    window.addEventListener("resize", resize);
    resize();
    applyMatcap(PAGE_MATCAP_INDEX[pageClass] ?? 0);
    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      disposeObject(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [pageClass]);

  return <div id="virus-bg" ref={mountRef} />;
}
