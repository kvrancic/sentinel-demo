import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { Puff } from "./ImpactFX";
import { TARGET_POSITION } from "./GroundTarget";

function StrikeDroneMesh() {
  return (
    <group scale={1.1}>
      {/* body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.2, 0.95, 10]} />
        <meshStandardMaterial
          color={"#1d1d1d"}
          roughness={0.4}
          metalness={0.4}
          emissive={"#220a10"}
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* nose */}
      <mesh position={[0, 0, -0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.13, 0.27, 10]} />
        <meshStandardMaterial color={"#161616"} roughness={0.4} metalness={0.5} />
      </mesh>
      {/* wing */}
      <mesh>
        <boxGeometry args={[1.05, 0.028, 0.24]} />
        <meshStandardMaterial color={"#161616"} roughness={0.55} />
      </mesh>
      {/* tail fin */}
      <mesh position={[0, 0.13, 0.4]}>
        <boxGeometry args={[0.025, 0.16, 0.13]} />
        <meshStandardMaterial color={"#161616"} />
      </mesh>
      {/* wingtip LEDs */}
      <mesh position={[0.5, 0, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color={"#ff2030"} fog={false} />
      </mesh>
      <mesh position={[-0.5, 0, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color={"#9fe9ff"} fog={false} />
      </mesh>
      {/* nose LED */}
      <mesh position={[0, 0, -0.7]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={"#ffe07a"} fog={false} />
      </mesh>
      {/* exhaust core + halo */}
      <mesh position={[0, 0, 0.5]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color={"#ffd97a"} fog={false} />
      </mesh>
      <mesh position={[0, 0, 0.5]}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshBasicMaterial
          color={"#ff6a30"}
          transparent
          opacity={0.45}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      <pointLight
        color={"#ff7a3a"}
        intensity={4}
        distance={8}
        decay={2}
        position={[0, 0, 0.5]}
      />
    </group>
  );
}

const TRAIL_LEN = 28;

export function StrikeDrone() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const launched = useDemo((s) => s.strikeDroneLaunched);
  const launchTime = useRef<number | null>(null);
  const startPos = useRef(new THREE.Vector3());
  const [puffShown, setPuffShown] = useState(false);
  const puffStart = useRef(0);
  const trailMeshes = useRef<(THREE.Mesh | null)[]>(
    Array(TRAIL_LEN).fill(null)
  );
  const trailAges = useRef<number[]>(Array(TRAIL_LEN).fill(99));
  const trailHead = useRef(0);
  const lastDrop = useRef(0);

  useEffect(() => {
    if (!launched) {
      launchTime.current = null;
      setPuffShown(false);
      trailAges.current.fill(99);
    }
  }, [launched]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    if (!launched) {
      ref.current.visible = false;
      hideTrail(trailMeshes.current);
      return;
    }

    if (launchTime.current === null) {
      launchTime.current = state.clock.elapsedTime;
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      const right = new THREE.Vector3()
        .crossVectors(fwd, new THREE.Vector3(0, 1, 0))
        .normalize();
      const initial = camera.position
        .clone()
        .add(fwd.clone().multiplyScalar(0.6))
        .add(new THREE.Vector3(0, -0.2, 0))
        .add(right.multiplyScalar(0.25));
      ref.current.position.copy(initial);
      startPos.current.copy(initial);
    }

    if (phase === "strike_impact" || phase === "resolve" || phase === "endcard") {
      ref.current.visible = false;
      hideTrail(trailMeshes.current);
      if (phase === "strike_impact" && !puffShown) {
        puffStart.current = state.clock.elapsedTime;
        setPuffShown(true);
      }
      return;
    }

    ref.current.visible = true;
    const target = TARGET_POSITION.clone();
    const dist = ref.current.position.distanceTo(target);
    const speed = Math.min(70, 30 + (state.clock.elapsedTime - launchTime.current) * 70);
    const dir = target.clone().sub(ref.current.position).normalize();
    const step = Math.min(dist, speed * dt);
    ref.current.position.add(dir.multiplyScalar(step));
    ref.current.lookAt(target);

    if (state.clock.elapsedTime - lastDrop.current > 0.03) {
      lastDrop.current = state.clock.elapsedTime;
      const idx = trailHead.current % TRAIL_LEN;
      trailHead.current++;
      const m = trailMeshes.current[idx];
      if (m) m.position.copy(ref.current.position);
      trailAges.current[idx] = 0;
    }
    for (let i = 0; i < TRAIL_LEN; i++) {
      trailAges.current[i] += dt;
      const m = trailMeshes.current[i];
      if (!m) continue;
      const a = trailAges.current[i];
      const op = Math.max(0, 0.85 - a * 1.3);
      m.visible = op > 0.01;
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = op;
      const s = Math.max(0.05, 0.85 - a * 0.7);
      m.scale.setScalar(s);
    }
  });

  return (
    <>
      <group ref={ref} visible={false}>
        <StrikeDroneMesh />
      </group>
      <group>
        {Array.from({ length: TRAIL_LEN }).map((_, i) => (
          <mesh
            key={i}
            ref={(el) => (trailMeshes.current[i] = el)}
            visible={false}
          >
            <sphereGeometry args={[0.16, 6, 6]} />
            <meshBasicMaterial
              color={"#ff7a40"}
              transparent
              opacity={0}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        ))}
      </group>
      <Puff
        position={[TARGET_POSITION.x, TARGET_POSITION.y + 0.3, TARGET_POSITION.z]}
        active={puffShown}
        startedAt={puffStart.current}
        scale={4}
        color={"#bd9670"}
      />
    </>
  );
}

function hideTrail(meshes: (THREE.Mesh | null)[]) {
  for (const m of meshes) if (m) m.visible = false;
}
