import {
  EffectComposer,
  ChromaticAberration,
  Vignette,
  Bloom,
  HueSaturation,
  BrightnessContrast,
} from "@react-three/postprocessing";
import { Vector2 } from "three";

/**
 * Visor look. Calibrated to NOT eat detail:
 *   - very faint chromatic aberration (visor edge tint, not a smear)
 *   - mild bloom (drone LEDs and exhaust glow, but no halo over terrain)
 *   - quiet vignette (frame the edges, don't black out the corners)
 *   - no full-frame noise — read like a clean visor, not a CRT
 */
export function PostFX() {
  return (
    <EffectComposer multisampling={2}>
      <ChromaticAberration
        offset={new Vector2(0.0006, 0.0008)}
        radialModulation
        modulationOffset={0.5}
      />
      <Bloom
        intensity={0.35}
        luminanceThreshold={0.78}
        luminanceSmoothing={0.2}
        mipmapBlur
      />
      <HueSaturation hue={0} saturation={-0.04} />
      <BrightnessContrast brightness={-0.01} contrast={0.04} />
      <Vignette eskil={false} offset={0.32} darkness={0.55} />
    </EffectComposer>
  );
}
