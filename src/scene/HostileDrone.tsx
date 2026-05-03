import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { HostileTrajectory } from "../utils/trajectories";
import { angleBetweenCameraAndPoint } from "../utils/projection";
import { GAZE } from "../narrative/timeline";
import { audio } from "../audio/AudioManager";

/**
 * Class-1 quadcopter. Low-poly silhouette readable at distance.
 * Spins rotors at full rate (just for the silhouette flicker, not real RPM).
 */
function QuadcopterMesh({ neutralized }: { neutralized: boolean }) {
  const rotorRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null]);
  useFrame((_, dt) => {
    if (neutralized) return;
    const speed = 60;
    for (const r of rotorRefs.current) {
      if (r) r.rotation.y += speed * dt;
    }
  });

  const armLen = 0.5;
  const color = neutralized ? "#2a2a2a" : "#1a1a1a";

  return (
    <group>
      {/* central body */}
      <mesh>
        <boxGeometry args={[0.42, 0.12, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.2} />
      </mesh>
      {/* battery pod */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.3, 0.08, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} />
      </mesh>
      {/* arms */}
      {[
        [armLen, 0, armLen],
        [-armLen, 0, armLen],
        [armLen, 0, -armLen],
        [-armLen, 0, -armLen],
      ].map((p, i) => (
        <group key={i} position={p as [number, number, number]}>
          <mesh
            position={[(-p[0] / armLen) * 0.18, 0, (-p[2] / armLen) * 0.18]}
            rotation={[0, Math.atan2(p[0], p[2]), 0]}
          >
            <cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.05, 8]} />
            <meshStandardMaterial color={"#0a0a0a"} roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh
            ref={(el) => (rotorRefs.current[i] = el)}
            position={[0, 0.08, 0]}
          >
            <boxGeometry args={[0.32, 0.005, 0.018]} />
            <meshStandardMaterial color={"#222"} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const SPAWN = new THREE.Vector3(80, 40, -180);
const APPROACH = new THREE.Vector3(15, 22, -55);

export function HostileDrone() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const trajectory = useMemo(() => new HostileTrajectory(SPAWN, APPROACH, 14), []);
  const lockState = useRef({ lockedT: 0 });
  const startTime = useRef<number | null>(null);
  const lastPos = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Vector3());

  const phase = useDemo((s) => s.phase);
  const threat = useDemo((s) => s.threat);

  // Reset start time on phase entry into detect_enter
  useEffect(() => {
    if (phase === "detect_enter") {
      startTime.current = null;
    }
  }, [phase]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    if (!threat) {
      ref.current.visible = false;
      return;
    }

    const visible = !threat.neutralized || phase === "neutralized";
    ref.current.visible = visible;

    if (!visible) return;

    if (startTime.current === null) startTime.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - startTime.current;

    const inActiveFlight =
      phase === "detect_enter" ||
      phase === "detect_hold" ||
      phase === "engage_prompt" ||
      phase === "engage_fire" ||
      phase === "intercept";

    if (inActiveFlight && !threat.neutralized) {
      trajectory.positionAt(t, tmp.current, state.clock.elapsedTime);
      lastPos.current.copy(ref.current.position);
      ref.current.position.copy(tmp.current);

      // Face toward operator with slight lean
      const lookTarget = camera.position.clone();
      ref.current.lookAt(lookTarget);
      ref.current.rotation.x += 0.18; // forward pitch

      // Update spatial audio position
      audio.setSpatialPosition("drone_whine", ref.current.position);

      // Update store with current position + range
      useDemo.getState().updateThreatPosition(ref.current.position);

      // Gaze-lock detection
      if (phase === "detect_hold" || phase === "engage_prompt") {
        const angle = angleBetweenCameraAndPoint(camera, ref.current.position);
        const within = angle < GAZE.LOCK_HALF_ANGLE_RAD;
        if (within) {
          lockState.current.lockedT += dt;
          if (
            lockState.current.lockedT >= GAZE.LOCK_DEBOUNCE_S &&
            !useDemo.getState().hostileLocked
          ) {
            useDemo.getState().setHostileLocked(true);
          }
        } else {
          lockState.current.lockedT = Math.max(0, lockState.current.lockedT - dt * 2);
          if (
            lockState.current.lockedT < 0.1 &&
            useDemo.getState().hostileLocked
          ) {
            useDemo.getState().setHostileLocked(false);
          }
        }
      }
    } else if (threat.neutralized) {
      // Falling debris — keep position but gravity-drop quickly
      ref.current.position.y -= dt * 8;
      ref.current.rotation.x += dt * 4;
      ref.current.rotation.z += dt * 2.5;
    }
  });

  return (
    <group ref={ref} visible={false}>
      <QuadcopterMesh neutralized={!!threat?.neutralized} />
    </group>
  );
}
