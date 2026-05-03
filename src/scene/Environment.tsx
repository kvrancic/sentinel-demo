import { Sky } from "@react-three/drei";
import * as THREE from "three";
import { Terrain, Scatter } from "./Terrain";

/**
 * High-desert dusk. Sun is BEHIND the operator (positive Z) so its warm
 * light rims the terrain, drone silhouettes pop against the bright sky
 * to the rear, and the operator looks down-range into a calm shadowed
 * valley — not into the sun.
 *
 * Camera defaults to facing -Z (yaw 0). So the sun is at +Z (behind),
 * slightly elevated, slightly to the right.
 */

const SUN_DIR = new THREE.Vector3(0.35, 0.22, 1).normalize();
const SUN_COLOR = new THREE.Color("#ffb27a");
const FOG_COLOR = new THREE.Color("#3a2a20");

export function EnvironmentScene() {
  return (
    <group>
      <Sky
        distance={4500}
        sunPosition={[SUN_DIR.x * 100, SUN_DIR.y * 100, SUN_DIR.z * 100]}
        inclination={0.49}
        azimuth={0.25}
        mieCoefficient={0.010}
        mieDirectionalG={0.92}
        rayleigh={2.6}
        turbidity={5}
      />

      {/* Lighter, longer-throw fog — distance fades but mid-ground is clear. */}
      <fogExp2 attach="fog" args={[FOG_COLOR.getHex(), 0.0014]} />

      {/* Warm rim/back light from sun + cool fill so the front-facing world
          has shape and the sky stays bright but doesn't blow out the camera. */}
      <hemisphereLight args={[0x6a7888, 0x4a3624, 0.55]} />
      <directionalLight
        position={[SUN_DIR.x * 80, SUN_DIR.y * 80, SUN_DIR.z * 80]}
        intensity={1.1}
        color={SUN_COLOR}
        castShadow={false}
      />
      <ambientLight intensity={0.28} color={"#352a22"} />

      <Terrain />
      <Scatter count={260} />
    </group>
  );
}
