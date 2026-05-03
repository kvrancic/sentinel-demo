import { useMemo } from "react";
import * as THREE from "three";

/**
 * Procedural high-desert terrain. Layered fbm-style noise gives subtle
 * dunes and ridges. Three layers:
 *   - near hero terrain (200m radius), high res
 *   - mid ridge silhouettes (500m), low res
 *   - distant ridgeline (kilometers), card-flat
 *
 * Materials are matte sandy with slight desaturation toward the horizon.
 */

export function fbm(x: number, y: number) {
  // 4-octave fbm using sine combinators (cheap, deterministic, no deps)
  const o1 = Math.sin(x * 0.013) * Math.cos(y * 0.011);
  const o2 = Math.sin(x * 0.041 + 0.7) * Math.cos(y * 0.037 - 0.4) * 0.5;
  const o3 = Math.sin(x * 0.092 - 1.1) * Math.cos(y * 0.097 + 0.2) * 0.25;
  const o4 = Math.sin(x * 0.21) * Math.cos(y * 0.19) * 0.12;
  return o1 + o2 + o3 + o4;
}

/** Sample hero terrain elevation at world (x, z). */
export function terrainHeight(x: number, z: number) {
  const dist = Math.sqrt(x * x + z * z);
  const rise = Math.max(0, dist - 63) * 0.012;
  return fbm(x, z) * 1.6 + rise;
}

function makeTerrainGeometry(size: number, segments: number, amp: number) {
  const g = new THREE.PlaneGeometry(size, size, segments, segments);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = fbm(x, z) * amp;
    // tilt away slightly so far edge rises a bit
    const dist = Math.sqrt(x * x + z * z);
    const rise = Math.max(0, dist - size * 0.15) * 0.012;
    pos.setY(i, h + rise);
  }
  g.computeVertexNormals();
  return g;
}

export function Terrain() {
  const heroGeo = useMemo(() => makeTerrainGeometry(420, 220, 1.6), []);
  const midGeo = useMemo(() => makeTerrainGeometry(2000, 80, 14), []);

  const ridgeGeo = useMemo(() => {
    // Far ridge silhouette: a single ring of low-poly peaks at ~3km
    const points: THREE.Vector3[] = [];
    const segments = 96;
    const radius = 3500;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const r = radius + Math.sin(i * 1.7) * 80 + Math.cos(i * 0.6) * 200;
      const h = 90 + Math.sin(i * 0.7) * 60 + Math.cos(i * 1.3) * 40;
      points.push(
        new THREE.Vector3(Math.cos(theta) * r, 0, Math.sin(theta) * r),
        new THREE.Vector3(Math.cos(theta) * r, h, Math.sin(theta) * r)
      );
    }
    const g = new THREE.BufferGeometry();
    const verts: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i < points.length; i++) {
      verts.push(points[i].x, points[i].y, points[i].z);
    }
    for (let i = 0; i < segments; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={heroGeo} receiveShadow position={[0, 0, 0]}>
        <meshStandardMaterial
          color={"#7a5a3c"}
          roughness={1}
          metalness={0}
          flatShading
        />
      </mesh>
      <mesh geometry={midGeo} position={[0, -0.4, 0]}>
        <meshStandardMaterial
          color={"#5a4128"}
          roughness={1}
          metalness={0}
          flatShading
        />
      </mesh>
      <mesh geometry={ridgeGeo} position={[0, -0.4, 0]}>
        <meshBasicMaterial color={"#241a14"} fog />
      </mesh>
    </group>
  );
}

export function Scatter({ count = 220 }: { count?: number }) {
  const rocks = useMemo(() => {
    const rng = mulberry32(42);
    const items: { p: [number, number, number]; r: number; s: number }[] = [];
    for (let i = 0; i < count; i++) {
      const angle = rng() * Math.PI * 2;
      const radius = 4 + Math.pow(rng(), 1.5) * 180;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = fbm(x, z) * 1.6 + 0.05;
      items.push({ p: [x, y, z], r: rng() * Math.PI * 2, s: 0.18 + rng() * 0.55 });
    }
    return items;
  }, [count]);

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.p} rotation={[0, r.r, 0]} scale={r.s}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={"#3a2e22"}
            roughness={1}
            metalness={0}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
