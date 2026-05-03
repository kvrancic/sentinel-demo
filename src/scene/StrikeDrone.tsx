import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { Puff } from "./ImpactFX";
import { TARGET_POSITION } from "./GroundTarget";

function StrikeDroneMesh() {
  // Forward axis: -Z. Nose at -Z, exhaust at +Z.
  return (
    <group>
      {/* body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 0.9, 10]} />
        <meshStandardMaterial color={"#1d1d1d"} roughness={0.4} metalness={0.4} />
      </mesh>
      {/* nose — apex points -Z */}
      <mesh position={[0, 0, -0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.25, 10]} />
        <meshStandardMaterial color={"#161616"} roughness={0.4} metalness={0.5} />
      </mesh>
      {/* wing */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.95, 0.025, 0.22]} />
        <meshStandardMaterial color={"#161616"} roughness={0.55} />
      </mesh>
      {/* tail */}
      <mesh position={[0, 0.12, 0.4]}>
        <boxGeometry args={[0.02, 0.14, 0.12]} />
        <meshStandardMaterial color={"#161616"} />
      </mesh>
      {/* exhaust at +Z (rear) */}
      <mesh position={[0, 0, 0.5]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color={"#ff9a55"} transparent opacity={0.9} />
      </mesh>
    </group>
  );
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

  useEffect(() => {
    if (!launched) {
      launchTime.current = null;
      setPuffShown(false);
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
        .add(right.multiplyScalar(0.25)); // shoulder mount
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

    if (dist <= 2.5 && phase === "strike_track") {
      // proximity detonation triggers transition via narrative loop time
    }
    void dt;
  });

  return (
    <>
      <group ref={ref} visible={false}>
        <StrikeDroneMesh />
      </group>
      <Puff
        position={[TARGET_POSITION.x, TARGET_POSITION.y + 0.3, TARGET_POSITION.z]}
        active={puffShown}
        startedAt={puffStart.current}
        scale={3.5}
        color={"#9c8260"}
      />
    </>
  );
}
