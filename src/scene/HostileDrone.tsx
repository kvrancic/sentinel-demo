import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { HostileTrajectory } from "../utils/trajectories";
import { angleBetweenCameraAndPoint } from "../utils/projection";
import { GAZE } from "../narrative/timeline";
import { audio } from "../audio/AudioManager";

/**
 * Hostile Class-1 quadcopter. Boosted visibility:
 *   - 1.4x scale (still reads as small drone, but actually visible at 100m+)
 *   - Pulsing red LED running lights on each arm
 *   - Soft glowing aura sphere (additive sprite via meshBasicMaterial)
 *   - Self-illuminating point light so it lifts off the dark sky
 *   - Visible rotor blur planes
 */
function QuadcopterMesh({ neutralized }: { neutralized: boolean }) {
  const rotorRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null]);
  const ledRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  useFrame((state, dt) => {
    if (!neutralized) {
      const speed = 80;
      for (const r of rotorRefs.current) {
        if (r) r.rotation.y += speed * dt;
      }
      if (ledRef.current) {
        const t = state.clock.elapsedTime;
        ledRef.current.children.forEach((c, i) => {
          const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (m && "opacity" in m) {
            m.opacity = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7);
          }
        });
      }
    }
    if (auraRef.current) {
      const t = state.clock.elapsedTime;
      auraRef.current.scale.setScalar(neutralized ? 0.001 : 1.0 + Math.sin(t * 3) * 0.07);
    }
  });

  const armLen = 0.7;
  const color = neutralized ? "#3a3a3a" : "#1a1a1a";

  return (
    <group scale={1.4}>
      {/* aura — additive halo to make drone pop against sky */}
      <mesh ref={auraRef}>
        <sphereGeometry args={[1.2, 16, 16]} />
        <meshBasicMaterial
          color={"#ff3a40"}
          transparent
          opacity={0.18}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {/* outer faint aura */}
      <mesh visible={!neutralized}>
        <sphereGeometry args={[2.4, 12, 12]} />
        <meshBasicMaterial
          color={"#ff2030"}
          transparent
          opacity={0.07}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* central body */}
      <mesh>
        <boxGeometry args={[0.5, 0.16, 0.5]} />
        <meshStandardMaterial
          color={color}
          roughness={0.55}
          metalness={0.2}
          emissive={"#3a0a10"}
          emissiveIntensity={neutralized ? 0 : 0.3}
        />
      </mesh>
      {/* battery pod */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[0.36, 0.1, 0.26]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* arms + motors + rotors */}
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
            <cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.06, 8]} />
            <meshStandardMaterial color={"#0a0a0a"} roughness={0.4} metalness={0.5} />
          </mesh>
          {/* rotor blur plane */}
          <mesh
            ref={(el) => (rotorRefs.current[i] = el)}
            position={[0, 0.1, 0]}
          >
            <ringGeometry args={[0.15, 0.45, 16]} />
            <meshBasicMaterial
              color={"#222"}
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* LED running lights — bright + pulsing */}
      <group ref={ledRef}>
        {[
          [armLen + 0.05, 0.05, armLen + 0.05],
          [-(armLen + 0.05), 0.05, armLen + 0.05],
          [armLen + 0.05, 0.05, -(armLen + 0.05)],
          [-(armLen + 0.05), 0.05, -(armLen + 0.05)],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshBasicMaterial
              color={i < 2 ? "#ff2030" : "#ff5560"}
              transparent
              opacity={0.95}
              fog={false}
            />
          </mesh>
        ))}
      </group>

      {/* self-illuminating point light */}
      {!neutralized && (
        <pointLight
          color={"#ff3a40"}
          intensity={2.5}
          distance={6}
          decay={2}
        />
      )}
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

      const lookTarget = camera.position.clone();
      ref.current.lookAt(lookTarget);
      ref.current.rotation.x += 0.18;

      audio.setSpatialPosition("drone_whine", ref.current.position);
      useDemo.getState().updateThreatPosition(ref.current.position);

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
          lockState.current.lockedT = Math.max(
            0,
            lockState.current.lockedT - dt * 2
          );
          if (
            lockState.current.lockedT < 0.1 &&
            useDemo.getState().hostileLocked
          ) {
            useDemo.getState().setHostileLocked(false);
          }
        }
      }
    } else if (threat.neutralized) {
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
