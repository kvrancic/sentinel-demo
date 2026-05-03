import { Sky } from "@react-three/drei";
import * as THREE from "three";
import { Terrain, Scatter } from "./Terrain";

/**
 * High-desert dusk. Sun low and warm, fog tinted amber-grey.
 * No HDRI required — drei's <Sky> uses Preetham atmospheric scattering
 * which gives a real, non-AI-generated sunset.
 */

const SUN_DIR = new THREE.Vector3(-0.4, 0.18, -1).normalize();
const SUN_COLOR = new THREE.Color("#ffb070");
const FOG_COLOR = new THREE.Color("#3a2618");

export function EnvironmentScene() {
  return (
    <group>
      {/* Atmospheric scattering sky — gives real sunset gradient. */}
      <Sky
        distance={4500}
        sunPosition={[SUN_DIR.x * 100, SUN_DIR.y * 100, SUN_DIR.z * 100]}
        inclination={0.49}
        azimuth={0.25}
        mieCoefficient={0.012}
        mieDirectionalG={0.92}
        rayleigh={3.2}
        turbidity={6}
      />

      {/* Exponential height fog — hides distance, blends to ridges. */}
      <fogExp2 attach="fog" args={[FOG_COLOR.getHex(), 0.0028]} />

      {/* Lighting. Warm low sun + cool sky fill. */}
      <hemisphereLight args={[0x4a5868, 0x3a2618, 0.35]} />
      <directionalLight
        position={[SUN_DIR.x * 60, SUN_DIR.y * 60, SUN_DIR.z * 60]}
        intensity={0.95}
        color={SUN_COLOR}
        castShadow={false}
      />
      <ambientLight intensity={0.15} color={"#1a1410"} />

      <Terrain />
      <Scatter count={260} />
    </group>
  );
}
