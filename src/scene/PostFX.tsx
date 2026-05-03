import {
  EffectComposer,
  ChromaticAberration,
  Vignette,
  Bloom,
  Noise,
  BrightnessContrast,
  HueSaturation,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";

/**
 * Visor look. Subtle. Every value tuned to remain unnoticeable until you
 * compare with a screenshot of the bare scene.
 */
export function PostFX() {
  return (
    <EffectComposer multisampling={2}>
      <ChromaticAberration
        offset={new Vector2(0.0010, 0.0014)}
        radialModulation
        modulationOffset={0.4}
      />
      <Bloom
        intensity={0.35}
        luminanceThreshold={0.85}
        luminanceSmoothing={0.18}
        mipmapBlur
      />
      <HueSaturation hue={0} saturation={-0.05} />
      <BrightnessContrast brightness={-0.02} contrast={0.06} />
      <Noise opacity={0.045} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.18} darkness={0.85} />
    </EffectComposer>
  );
}
