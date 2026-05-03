import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { angleBetweenCameraAndPoint } from "../utils/projection";
import { GAZE } from "../narrative/timeline";

export const TARGET_POSITION = new THREE.Vector3(-30, -0.4, -120);

/**
 * Stationary non-human target: a generic light technical (open-bed pickup).
 * No markings, no flag, no identifying signage.
 * Built from primitives for clean silhouette.
 */
function VehicleMesh() {
  return (
    <group>
      {/* chassis */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[5, 0.45, 1.95]} />
        <meshStandardMaterial color={"#2a241c"} roughness={0.85} />
      </mesh>
      {/* cab */}
      <mesh position={[-0.7, 1.1, 0]}>
        <boxGeometry args={[1.9, 0.95, 1.85]} />
        <meshStandardMaterial color={"#2a241c"} roughness={0.85} />
      </mesh>
      {/* windshield */}
      <mesh position={[0.05, 1.18, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.6, 0.7, 1.6]} />
        <meshStandardMaterial color={"#0a0a0a"} roughness={0.3} metalness={0.6} />
      </mesh>
      {/* bed */}
      <mesh position={[1.5, 0.95, 0]}>
        <boxGeometry args={[2.2, 0.6, 1.85]} />
        <meshStandardMaterial color={"#221c14"} roughness={0.85} />
      </mesh>
      {/* wheels */}
      {[
        [-1.8, 0.35, 0.85],
        [-1.8, 0.35, -0.85],
        [1.6, 0.35, 0.85],
        [1.6, 0.35, -0.85],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.32, 12]} />
          <meshStandardMaterial color={"#0e0c0a"} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function GroundTarget() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const lockState = useRef({ lockedT: 0 });
  const destroyed = useRef(false);
  const destroyTime = useRef(0);

  const visible =
    phase === "calm" ||
    phase === "acquire" ||
    phase === "deploy_prompt" ||
    phase === "deploy_fire" ||
    phase === "strike_track" ||
    phase === "strike_impact" ||
    phase === "resolve" ||
    phase === "endcard";

  useEffect(() => {
    if (phase === "strike_impact") {
      destroyed.current = true;
      destroyTime.current = performance.now() / 1000;
    }
    if (phase === "ambient" || phase === "boot") {
      destroyed.current = false;
    }
  }, [phase]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    ref.current.visible = visible;
    if (!visible) return;

    if (phase === "acquire" || phase === "deploy_prompt") {
      const angle = angleBetweenCameraAndPoint(camera, TARGET_POSITION);
      const within = angle < GAZE.ACQUIRE_HALF_ANGLE_RAD;
      if (within) {
        lockState.current.lockedT += dt;
        if (
          lockState.current.lockedT >= GAZE.ACQUIRE_DEBOUNCE_S &&
          !useDemo.getState().acquireLocked
        ) {
          useDemo.getState().setAcquireLocked(true);
        }
      } else {
        lockState.current.lockedT = Math.max(0, lockState.current.lockedT - dt * 2);
        if (
          lockState.current.lockedT < 0.1 &&
          useDemo.getState().acquireLocked
        ) {
          useDemo.getState().setAcquireLocked(false);
        }
      }
    }

    // tilt + sink slightly after destruction
    if (destroyed.current) {
      const age = state.clock.elapsedTime - destroyTime.current;
      const k = Math.min(1, age / 1.2);
      ref.current.rotation.z = k * -0.18;
      ref.current.position.y = TARGET_POSITION.y - k * 0.2;
    }
  });

  return (
    <group
      ref={ref}
      position={[TARGET_POSITION.x, TARGET_POSITION.y, TARGET_POSITION.z]}
      visible={false}
    >
      <VehicleMesh />
    </group>
  );
}
