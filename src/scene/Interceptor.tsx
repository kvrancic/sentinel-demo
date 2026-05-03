import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { Puff } from "./ImpactFX";

/**
 * Sleek wedge-shaped interceptor. Boosted visibility:
 *   - bright glowing exhaust + trail of fading sprites
 *   - blue/red running LEDs
 *   - self-illuminating point light
 */
function InterceptorMesh() {
  const exhaustRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (exhaustRef.current) {
      const t = state.clock.elapsedTime;
      exhaustRef.current.scale.setScalar(0.9 + Math.sin(t * 30) * 0.18);
    }
  });
  return (
    <group scale={1.25}>
      {/* nose cone — apex points -Z (forward) */}
      <mesh position={[0, 0, -0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.32, 8]} />
        <meshStandardMaterial
          color={"#1c1c1c"}
          roughness={0.4}
          metalness={0.4}
          emissive={"#220a10"}
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* body */}
      <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
        <meshStandardMaterial color={"#1c1c1c"} roughness={0.45} metalness={0.4} />
      </mesh>
      {/* fins */}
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
      {/* nose LED */}
      <mesh position={[0, 0, -0.36]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color={"#9fe9ff"} fog={false} />
      </mesh>
      {/* exhaust core */}
      <mesh position={[0, 0, 0.18]} ref={exhaustRef}>
        <sphereGeometry args={[0.085, 12, 12]} />
        <meshBasicMaterial color={"#ffd97a"} transparent opacity={1} fog={false} />
      </mesh>
      {/* exhaust glow halo */}
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshBasicMaterial
          color={"#ff6a30"}
          transparent
          opacity={0.45}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {/* big aura */}
      <mesh>
        <sphereGeometry args={[0.7, 12, 12]} />
        <meshBasicMaterial
          color={"#ff4040"}
          transparent
          opacity={0.10}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      <pointLight
        color={"#ff7a3a"}
        intensity={3}
        distance={6}
        decay={2}
        position={[0, 0, 0.18]}
      />
    </group>
  );
}

interface TrailDot {
  pos: THREE.Vector3;
  age: number;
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
  const trail = useRef<TrailDot[]>([]);
  const trailRef = useRef<THREE.Group>(null);
  const lastTrailDrop = useRef(0);

  useEffect(() => {
    if (!launched) {
      launchTime.current = null;
      speed.current = 0;
      setPuffShown(false);
      trail.current = [];
    }
  }, [launched]);

  useFrame((state, dt) => {
    if (!ref.current) return;

    if (!launched || !threat) {
      ref.current.visible = false;
      if (trailRef.current) trailRef.current.visible = false;
      return;
    }

    if (launchTime.current === null) {
      launchTime.current = state.clock.elapsedTime;
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      const right = new THREE.Vector3()
        .crossVectors(fwd, new THREE.Vector3(0, 1, 0))
        .normalize();
      const startPos = camera.position
        .clone()
        .add(fwd.clone().multiplyScalar(0.5))
        .add(new THREE.Vector3(0, -0.5, 0))
        .add(right.multiplyScalar(0.1));
      ref.current.position.copy(startPos);
    }

    if (phase === "neutralized" || (threat && threat.neutralized)) {
      ref.current.visible = false;
      if (trailRef.current) trailRef.current.visible = false;
      return;
    }

    ref.current.visible = true;
    if (trailRef.current) trailRef.current.visible = true;

    const target = threat.position.clone();
    const dist = ref.current.position.distanceTo(target);
    speed.current = Math.min(speed.current + 80 * dt, 110);
    const dir = target.clone().sub(ref.current.position).normalize();
    const step = Math.min(dist, speed.current * dt);
    ref.current.position.add(dir.multiplyScalar(step));
    ref.current.lookAt(target);

    // drop trail dots
    if (state.clock.elapsedTime - lastTrailDrop.current > 0.025) {
      lastTrailDrop.current = state.clock.elapsedTime;
      trail.current.push({ pos: ref.current.position.clone(), age: 0 });
      if (trail.current.length > 30) trail.current.shift();
    }
    for (const d of trail.current) d.age += dt;
    trail.current = trail.current.filter((d) => d.age < 0.6);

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
      <group ref={trailRef}>
        {trail.current.map((d, i) => (
          <mesh key={i} position={[d.pos.x, d.pos.y, d.pos.z]}>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshBasicMaterial
              color={"#ff8855"}
              transparent
              opacity={Math.max(0, 0.7 - d.age * 1.2)}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        ))}
      </group>
      <Puff
        position={puffPos.current}
        active={puffShown}
        startedAt={puffStart.current}
        scale={1.5}
        color={"#ffaa66"}
      />
    </>
  );
}
