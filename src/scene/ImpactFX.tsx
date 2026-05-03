import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface PuffProps {
  position: [number, number, number];
  active: boolean;
  startedAt: number;
  scale?: number;
  color?: string;
}

export function Puff({
  position,
  active,
  startedAt,
  scale = 1,
  color = "#cfb893",
}: PuffProps) {
  const ref = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    const arr: { dir: THREE.Vector3; size: number; tilt: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr.push({
        dir: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi) * 0.6 + 0.2,
          Math.sin(phi) * Math.sin(theta)
        ),
        size: 0.25 + Math.random() * 0.5,
        tilt: Math.random() * Math.PI,
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    if (!active) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const age = Math.max(0, state.clock.elapsedTime - startedAt);
    const lifeT = THREE.MathUtils.clamp(age / 0.85, 0, 1);
    const grow = 1 - Math.pow(1 - lifeT, 3);
    ref.current.scale.setScalar(grow * scale * 1.6 + 0.3);
    const op = 1 - lifeT;
    ref.current.children.forEach((c) => {
      const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (m && "opacity" in m) {
        m.opacity = op * 0.85;
        m.transparent = true;
      }
    });
  });

  return (
    <group ref={ref} position={position} visible={false}>
      {particles.map((p, i) => (
        <mesh
          key={i}
          position={p.dir
            .clone()
            .multiplyScalar(0.4)
            .toArray()}
          rotation={[p.tilt, p.tilt * 0.7, 0]}
          scale={p.size}
        >
          <sphereGeometry args={[1, 6, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.0} fog />
        </mesh>
      ))}
    </group>
  );
}
