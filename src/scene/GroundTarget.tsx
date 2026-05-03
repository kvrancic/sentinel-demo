import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { angleBetweenCameraAndPoint } from "../utils/projection";
import { GAZE } from "../narrative/timeline";
import { terrainHeight } from "./Terrain";

const TX = -30;
const TZ = -120;
// Vehicle group origin at terrain level so wheels (y=0.35 in group) plant.
export const TARGET_POSITION = new THREE.Vector3(TX, terrainHeight(TX, TZ), TZ);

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

/** Targeting beacon: a vertical pulsing column above the vehicle.
 *  Lifts the target off the dark terrain so the operator can find it. */
function TargetBeacon({ alive }: { alive: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  useFrame((state) => {
    if (!ref.current) return;
    if (!alive) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const t = state.clock.elapsedTime;
    ringRefs.current.forEach((r, i) => {
      if (!r) return;
      const ph = (t * 1.4 + i * 0.7) % 2;
      const k = ph;
      const m = r.material as THREE.MeshBasicMaterial;
      m.opacity = Math.max(0, 0.5 - k * 0.25);
      r.scale.setScalar(0.6 + k * 1.6);
    });
  });
  return (
    <group ref={ref} position={[0, 1.5, 0]}>
      {/* vertical light column */}
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[0.1, 0.5, 8, 10, 1, true]} />
        <meshBasicMaterial
          color={"#ff2a30"}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {/* core glow */}
      <mesh>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial color={"#ff3340"} transparent opacity={0.85} fog={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.1, 16, 16]} />
        <meshBasicMaterial
          color={"#ff2030"}
          transparent
          opacity={0.18}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {/* expanding rings */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => (ringRefs.current[i] = el)}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.7, 0.85, 32]} />
          <meshBasicMaterial
            color={"#ff4050"}
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      ))}
      <pointLight color={"#ff3a40"} intensity={4} distance={20} decay={2} />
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
      <TargetBeacon alive={!destroyed.current} />
    </group>
  );
}
