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

interface TrailDot {
  pos: THREE.Vector3;
  age: number;
}

export function StrikeDrone() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const launched = useDemo((s) => s.strikeDroneLaunched);
  const launchTime = useRef<number | null>(null);
  const startPos = useRef(new THREE.Vector3());
  const [puffShown, setPuffShown] = useState(false);
  const puffStart = useRef(0);
  const trail = useRef<TrailDot[]>([]);
  const lastDrop = useRef(0);

  useEffect(() => {
    if (!launched) {
      launchTime.current = null;
      setPuffShown(false);
      trail.current = [];
    }
  }, [launched]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    if (!launched) {
      ref.current.visible = false;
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
      trail.current.push({ pos: ref.current.position.clone(), age: 0 });
      if (trail.current.length > 36) trail.current.shift();
    }
    for (const d of trail.current) d.age += dt;
    trail.current = trail.current.filter((d) => d.age < 0.7);
  });

  return (
    <>
      <group ref={ref} visible={false}>
        <StrikeDroneMesh />
      </group>
      {trail.current.map((d, i) => (
        <mesh key={i} position={[d.pos.x, d.pos.y, d.pos.z]}>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshBasicMaterial
            color={"#ff7a40"}
            transparent
            opacity={Math.max(0, 0.7 - d.age * 1.0)}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ))}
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
