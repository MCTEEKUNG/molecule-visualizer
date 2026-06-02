"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ATOM_COLORS, ATOM_RADII, type Molecule } from "@/lib/chemistry";

interface Props {
  molecule: Molecule;
  viewMode: "ballandstick" | "spacefill" | "wireframe";
}

export default function ThreeViewer({ molecule, viewMode }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !molecule) return;

    const w = el.clientWidth;
    const h = el.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 1000);
    camera.position.set(0, 0, 8);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const point1 = new THREE.PointLight(0xffffff, 1, 50);
    point1.position.set(5, 5, 5);
    const point2 = new THREE.PointLight(0x4488ff, 0.5, 50);
    point2.position.set(-5, -5, 5);
    scene.add(ambient, point1, point2);

    const group = new THREE.Group();

    molecule.atoms.forEach((atom) => {
      const baseRadius = ATOM_RADII[atom.symbol] ?? ATOM_RADII.DEFAULT;
      const radius = viewMode === "spacefill" ? baseRadius * 1.6 : baseRadius * 0.5;
      const color = ATOM_COLORS[atom.symbol] ?? ATOM_COLORS.DEFAULT;

      const geo =
        viewMode === "wireframe"
          ? new THREE.SphereGeometry(0.1, 8, 8)
          : new THREE.SphereGeometry(radius, 32, 32);

      const mat =
        viewMode === "wireframe"
          ? new THREE.MeshBasicMaterial({ color, wireframe: true })
          : new THREE.MeshPhongMaterial({
              color,
              shininess: 80,
              specular: new THREE.Color(0x444444),
            });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(atom.x, atom.y, atom.z);
      group.add(mesh);
    });

    if (viewMode !== "spacefill") {
      molecule.bonds.forEach(([a, b, order]) => {
        const atomA = molecule.atoms[a];
        const atomB = molecule.atoms[b];
        const start = new THREE.Vector3(atomA.x, atomA.y, atomA.z);
        const end = new THREE.Vector3(atomB.x, atomB.y, atomB.z);
        const dir = new THREE.Vector3().subVectors(end, start);
        const length = dir.length();
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

        const bondColor = order >= 2 ? 0x88aaff : order === 1.5 ? 0x66ddaa : 0xcccccc;
        const cyl = new THREE.CylinderGeometry(0.08, 0.08, length, 12);
        const mat2 = new THREE.MeshPhongMaterial({ color: bondColor, shininess: 40 });
        const bond = new THREE.Mesh(cyl, mat2);
        bond.position.copy(mid);
        bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        group.add(bond);
      });
    }

    scene.add(group);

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
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isDragging) group.rotation.y += 0.003;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      el.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [molecule, viewMode]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
