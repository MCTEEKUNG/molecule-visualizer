"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { type Molecule } from "@/lib/chemistry";
import { covalentRadius, getElement } from "@/lib/periodic-table";
import { categoryColor } from "@/lib/element-ui";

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
  if (en >= 1.6) return "#f2f2f5"; // moderate
  return "#6fb0ff"; // low (metals)
}

// Billboard text sprite: element symbol + EN value, drawn on a canvas.
function makeLabel(symbol: string, tint: string): THREE.Sprite | null {
  const el = getElement(symbol);
  const en = el?.electronegativity ?? null;
  const W = 256;
  const H = 140;
  // draw at 3x so the text stays crisp on 2.5–3x phone screens (Z Fold); layout stays in W×H units
  const S = 3;
  const canvas = document.createElement("canvas");
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(S, S);

  // pill background
  const r = 28;
  ctx.fillStyle = "rgba(14,14,18,0.78)";
  ctx.strokeStyle = `${tint}88`;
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
  ctx.fillStyle = tint;
  ctx.font = "700 70px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.fillText(symbol, W / 2, 66);

  ctx.fillStyle = enColor(en);
  ctx.font = "600 34px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.fillText(en == null ? "EN —" : `EN ${en}`, W / 2, 112);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.95, 0.52, 1);
  sprite.renderOrder = 999;
  return sprite;
}

export default function ThreeViewer({ molecule, viewMode, showLabels = true }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  // orientation + zoom survive rebuilds (view-mode / label toggles, new atoms)
  const quatRef = useRef(new THREE.Quaternion());
  const zoomRef = useRef(8);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !molecule) return;

    const w = el.clientWidth;
    const h = el.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    // Cap DPR: mobile devices report 3–4x, which makes WebGL render at huge
    // resolutions for no visible gain and tanks the framerate.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 1000);
    camera.position.set(0, 0, zoomRef.current);

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    const point1 = new THREE.PointLight(0xffffff, 1, 50);
    point1.position.set(5, 5, 5);
    const point2 = new THREE.PointLight(0xffffff, 0.5, 50); // white rim light
    point2.position.set(-5, -5, 5);
    scene.add(ambient, point1, point2);

    const group = new THREE.Group();
    group.quaternion.copy(quatRef.current);

    molecule.atoms.forEach((atom) => {
      const baseRadius = covalentRadius(atom.symbol);
      const radius = viewMode === "spacefill" ? baseRadius * 1.6 : baseRadius * 0.5;
      const color = categoryColor(getElement(atom.symbol)?.category ?? "unknown");

      const geo =
        viewMode === "wireframe"
          ? new THREE.SphereGeometry(0.1, 8, 8)
          : new THREE.SphereGeometry(radius, 40, 40);

      const mat =
        viewMode === "wireframe"
          ? new THREE.MeshBasicMaterial({ color, wireframe: true })
          : new THREE.MeshPhongMaterial({
              color,
              emissive: new THREE.Color(color).multiplyScalar(0.3),
              shininess: 70,
              specular: new THREE.Color(0x444444),
            });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(atom.x, atom.y, atom.z);
      group.add(mesh);

      if (showLabels) {
        const label = makeLabel(atom.symbol, color);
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

        const bondColor = order >= 2 ? 0xffffff : order === 1.5 ? 0xd0d0d6 : 0x9a9aa4;
        const cyl = new THREE.CylinderGeometry(0.075, 0.075, length, 24);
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

    // ── Interaction: pointer events (mouse + touch + pen), inertia, pinch & wheel zoom ──
    const AUTO_SPIN = reduceMotion ? 0 : 0.0035; // rad per 60fps-frame, resumes after release
    const pointers = new Map<number, { x: number; y: number }>();
    let isDragging = false;
    let velX = AUTO_SPIN;
    let velY = 0;
    let targetZ = zoomRef.current;
    let pinchDist = 0;
    const AX_Y = new THREE.Vector3(0, 1, 0);
    const AX_X = new THREE.Vector3(1, 0, 0);
    const qa = new THREE.Quaternion();
    const qb = new THREE.Quaternion();
    // rotate in screen space (camera axes), so dragging always feels attached to the finger
    const spin = (ax: number, ay: number) => {
      qa.setFromAxisAngle(AX_Y, ax);
      qb.setFromAxisAngle(AX_X, ay);
      group.quaternion.premultiply(qa).premultiply(qb);
    };
    const clampZ = (z: number) => Math.max(2.5, Math.min(20, z));

    const onDown = (e: PointerEvent) => {
      el.setPointerCapture?.(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        isDragging = true;
        velX = 0;
        velY = 0;
      } else if (pointers.size === 2) {
        isDragging = false;
        const [p1, p2] = [...pointers.values()];
        pinchDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (pinchDist > 0) targetZ = clampZ(targetZ * (pinchDist / d));
        pinchDist = d;
      } else if (isDragging) {
        const k = 0.009;
        spin(dx * k, dy * k);
        // low-pass the instantaneous velocity so the release-fling feels smooth
        velX += (dx * k - velX) * 0.5;
        velY += (dy * k - velY) * 0.5;
      }
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      el.releasePointerCapture?.(e.pointerId);
      if (pointers.size === 0) isDragging = false;
      else if (pointers.size === 1) {
        isDragging = true;
        velX = 0;
        velY = 0;
      }
    };
    const onWheel = (e: WheelEvent) => {
      // Only hijack the wheel for zoom in the desktop fixed-height layout (≥lg),
      // where the page itself doesn't scroll. On smaller layouts let the wheel /
      // touchpad scroll the page normally instead of trapping it on the canvas.
      if (window.innerWidth < 1024) return;
      e.preventDefault();
      targetZ = clampZ(targetZ + e.deltaY * 0.012);
    };
    const onDblClick = () => {
      group.quaternion.identity();
      targetZ = 8;
      velX = AUTO_SPIN;
      velY = 0;
    };
    const onResize = () => {
      const nw = el.clientWidth;
      const nh = el.clientHeight;
      if (nw === 0 || nh === 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("dblclick", onDblClick);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    // the card itself resizes on fold/unfold, rotation and layout changes without a window resize
    const ro = new ResizeObserver(onResize);
    ro.observe(el);

    let frameId = 0;
    let active = false;
    let lastT = performance.now();
    const tick = () => {
      if (!active) return;
      frameId = requestAnimationFrame(tick);
      const now = performance.now();
      const f = Math.min(3, (now - lastT) / 16.667); // frame-rate independent (60fps = 1)
      lastT = now;
      const t = Math.min(1, (now - startTime) / (assembleMs || 1));
      const ease = 1 - Math.pow(1 - t, 3);
      const s = 0.15 + 0.85 * ease;
      group.scale.set(s, s, s);
      if (!isDragging) {
        // inertia: glide, then settle back to the slow idle spin
        spin(velX * f, velY * f);
        const damp = 1 - Math.pow(0.93, f);
        velX += (AUTO_SPIN - velX) * damp;
        velY += (0 - velY) * damp;
      }
      camera.position.z += (targetZ - camera.position.z) * (1 - Math.pow(0.85, f));
      renderer.render(scene, camera);
    };
    const start = () => {
      if (active) return;
      active = true;
      lastT = performance.now();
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
      quatRef.current.copy(group.quaternion);
      zoomRef.current = targetZ;
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("dblclick", onDblClick);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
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

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab select-none active:cursor-grabbing"
      style={{ touchAction: "none" }}
    />
  );
}
