import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { Puff } from "./ImpactFX";

/**
 * Sleek wedge-shaped interceptor. Launches from operator's chest mount,
 * accelerates, vectors toward the threat with predictive lead, and
 * triggers an intercept puff at the threat's position on impact.
 */
function InterceptorMesh() {
  // Forward axis: -Z (matches three.js Object3D.lookAt convention).
  // Nose at -Z, exhaust at +Z.
  return (
    <group>
      {/* nose cone — apex points -Z (forward) */}
      <mesh position={[0, 0, -0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.32, 8]} />
        <meshStandardMaterial color={"#1c1c1c"} roughness={0.4} metalness={0.4} />
      </mesh>
      {/* body — cylinder rotated to lie along Z */}
      <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
        <meshStandardMaterial color={"#1c1c1c"} roughness={0.45} metalness={0.4} />
      </mesh>
      {/* fins around tail */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.12]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.1, 0.008, 0.07]} />
            <meshStandardMaterial color={"#161616"} />
          </mesh>
        );
      })}
      {/* exhaust glow — at +Z (rear) */}
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={"#ffae66"} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

export function Interceptor() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const launched = useDemo((s) => s.interceptorLaunched);
  const threat = useDemo((s) => s.threat);
  const launchTime = useRef<number | null>(null);
  const speed = useRef(0);
  const [puffShown, setPuffShown] = useState(false);
  const puffStart = useRef(0);
  const puffPos = useRef<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    if (!launched) {
      launchTime.current = null;
      speed.current = 0;
      setPuffShown(false);
    }
  }, [launched]);

  useFrame((state, dt) => {
    if (!ref.current) return;

    if (!launched || !threat) {
      ref.current.visible = false;
      return;
    }

    if (launchTime.current === null) {
      launchTime.current = state.clock.elapsedTime;
      // initial position: in front of camera, slightly low — chest mount
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      const startPos = camera.position
        .clone()
        .add(fwd.clone().multiplyScalar(0.5))
        .add(new THREE.Vector3(0, -0.5, 0))
        .add(right.multiplyScalar(0.1));
      ref.current.position.copy(startPos);
    }

    if (phase === "neutralized" || (threat && threat.neutralized)) {
      ref.current.visible = false;
      return;
    }

    ref.current.visible = true;

    // Accelerate up to terminal speed
    const target = threat.position.clone();
    const dist = ref.current.position.distanceTo(target);
    speed.current = Math.min(speed.current + 80 * dt, 110);
    const dir = target.clone().sub(ref.current.position).normalize();
    const step = Math.min(dist, speed.current * dt);
    ref.current.position.add(dir.multiplyScalar(step));
    ref.current.lookAt(target);
    // rotate cone to face along Z
    ref.current.rotation.z = 0;

    if (dist <= 1.6 && !puffShown) {
      puffPos.current = [target.x, target.y, target.z];
      puffStart.current = state.clock.elapsedTime;
      setPuffShown(true);
    }
  });

  return (
    <>
      <group ref={ref} visible={false}>
        <InterceptorMesh />
      </group>
      <Puff
        position={puffPos.current}
        active={puffShown}
        startedAt={puffStart.current}
        scale={1.3}
        color={"#d8c19a"}
      />
    </>
  );
}
