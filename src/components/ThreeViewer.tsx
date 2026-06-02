"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { type Molecule } from "@/lib/chemistry";
import { elementColor, covalentRadius, getElement } from "@/lib/periodic-table";

interface Props {
  molecule: Molecule;
  viewMode: "ballandstick" | "spacefill" | "wireframe";
  showLabels?: boolean;
}

// Color a label's EN value so highs read warm and lows read cool — a quick visual
// cue for electronegativity trends.
function enColor(en: number | null): string {
  if (en == null) return "#8a929d";
  if (en >= 3.0) return "#ff7a5c"; // very high (O, F, Cl…)
  if (en >= 2.2) return "#ffb454"; // high
  if (en >= 1.6) return "#c4f042"; // moderate
  return "#6fb0ff"; // low (metals)
}

// Billboard text sprite: element symbol + EN value, drawn on a canvas.
function makeLabel(symbol: string): THREE.Sprite | null {
  const el = getElement(symbol);
  const en = el?.electronegativity ?? null;
  const W = 256;
  const H = 140;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // pill background
  const r = 28;
  ctx.fillStyle = "rgba(10,13,17,0.82)";
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r, 6);
  ctx.arcTo(W - 6, 6, W - 6, H - 6, r);
  ctx.arcTo(W - 6, H - 6, 6, H - 6, r);
  ctx.arcTo(6, H - 6, 6, 6, r);
  ctx.arcTo(6, 6, W - 6, 6, r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#eef2f6";
  ctx.font = "700 70px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.fillText(symbol, W / 2, 66);

  ctx.fillStyle = enColor(en);
  ctx.font = "600 34px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.fillText(en == null ? "EN —" : `EN ${en}`, W / 2, 112);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.95, 0.52, 1);
  sprite.renderOrder = 999;
  return sprite;
}

export default function ThreeViewer({ molecule, viewMode, showLabels = true }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !molecule) return;

    const w = el.clientWidth;
    const h = el.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    // Cap DPR: mobile devices report 3–4x, which makes WebGL render at huge
    // resolutions for no visible gain and tanks the framerate.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 1000);
    camera.position.set(0, 0, 8);

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    const point1 = new THREE.PointLight(0xffffff, 1, 50);
    point1.position.set(5, 5, 5);
    const point2 = new THREE.PointLight(0xc4f042, 0.45, 50); // reactive-lime rim light
    point2.position.set(-5, -5, 5);
    scene.add(ambient, point1, point2);

    const group = new THREE.Group();

    molecule.atoms.forEach((atom) => {
      const baseRadius = covalentRadius(atom.symbol);
      const radius = viewMode === "spacefill" ? baseRadius * 1.6 : baseRadius * 0.5;
      const color = elementColor(atom.symbol);

      const geo =
        viewMode === "wireframe"
          ? new THREE.SphereGeometry(0.1, 8, 8)
          : new THREE.SphereGeometry(radius, 24, 24);

      const mat =
        viewMode === "wireframe"
          ? new THREE.MeshBasicMaterial({ color, wireframe: true })
          : new THREE.MeshPhongMaterial({
              color,
              shininess: 90,
              specular: new THREE.Color(0x555555),
            });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(atom.x, atom.y, atom.z);
      group.add(mesh);

      if (showLabels) {
        const label = makeLabel(atom.symbol);
        if (label) {
          const lift = (viewMode === "spacefill" ? radius : radius + 0.25) + 0.28;
          label.position.set(atom.x, atom.y + lift, atom.z);
          group.add(label);
        }
      }
    });

    if (viewMode !== "spacefill") {
      molecule.bonds.forEach(([a, b, order]) => {
        const atomA = molecule.atoms[a];
        const atomB = molecule.atoms[b];
        if (!atomA || !atomB) return;
        const start = new THREE.Vector3(atomA.x, atomA.y, atomA.z);
        const end = new THREE.Vector3(atomB.x, atomB.y, atomB.z);
        const dir = new THREE.Vector3().subVectors(end, start);
        const length = dir.length();
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

        const bondColor = order >= 2 ? 0xc4f042 : order === 1.5 ? 0x9be36b : 0xb8c0cc;
        const cyl = new THREE.CylinderGeometry(0.075, 0.075, length, 14);
        const mat2 = new THREE.MeshPhongMaterial({ color: bondColor, shininess: 40 });
        const bond = new THREE.Mesh(cyl, mat2);
        bond.position.copy(mid);
        bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        group.add(bond);
      });
    }

    scene.add(group);

    // "assembling" scale-in so each rebuild reads as a live simulation
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const startTime = performance.now();
    const assembleMs = reduceMotion ? 0 : 520;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: MouseEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };
    const onMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      group.rotation.y += dx * 0.01;
      group.rotation.x += dy * 0.01;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onWheel = (e: WheelEvent) => {
      // Only hijack the wheel for zoom in the desktop fixed-height layout (≥lg),
      // where the page itself doesn't scroll. On smaller layouts let the wheel /
      // touchpad scroll the page normally instead of trapping it on the canvas.
      if (window.innerWidth < 1024) return;
      e.preventDefault();
      camera.position.z = Math.max(2, Math.min(20, camera.position.z + e.deltaY * 0.01));
    };
    const onResize = () => {
      const nw = el.clientWidth;
      const nh = el.clientHeight;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    };

    el.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mousemove", onMove);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);

    let frameId = 0;
    let active = false;
    const tick = () => {
      if (!active) return;
      frameId = requestAnimationFrame(tick);
      const t = Math.min(1, (performance.now() - startTime) / (assembleMs || 1));
      const ease = 1 - Math.pow(1 - t, 3);
      const s = 0.15 + 0.85 * ease;
      group.scale.set(s, s, s);
      if (!isDragging) group.rotation.y += 0.0035;
      renderer.render(scene, camera);
    };
    const start = () => {
      if (active) return;
      active = true;
      tick();
    };
    const stop = () => {
      active = false;
      cancelAnimationFrame(frameId);
    };

    // Pause the loop when the canvas scrolls off-screen or the tab is hidden —
    // the single biggest battery/perf win on mobile.
    const io = new IntersectionObserver(
      (entries) => (entries[0]?.isIntersecting && !document.hidden ? start() : stop()),
      { threshold: 0.05 },
    );
    io.observe(el);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      // dispose geometries, materials and label textures to avoid leaks across rebuilds
      scene.traverse((obj) => {
        const o = obj as Partial<THREE.Mesh> & {
          material?: THREE.Material | THREE.Material[];
        };
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        mats.forEach((m) => {
          const mm = m as THREE.Material & { map?: THREE.Texture };
          mm.map?.dispose?.();
          mm.dispose?.();
        });
      });
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [molecule, viewMode, showLabels]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
