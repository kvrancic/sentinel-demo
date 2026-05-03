import { Suspense } from "react";
import { EnvironmentScene } from "./Environment";
import { Operator } from "./Operator";
import { HostileDrone } from "./HostileDrone";
import { Interceptor } from "./Interceptor";
import { GroundTarget } from "./GroundTarget";
import { StrikeDrone } from "./StrikeDrone";
import { PostFX } from "./PostFX";
import { HostileBracket, AcquireBracket } from "../hud/ThreatBracket";
import { OffscreenIndicatorBridge } from "../hud/OffscreenIndicator";
import { RadarBridge } from "../hud/Radar";
import { PitchLadderBridge } from "../hud/PitchLadder";

export function Scene() {
  return (
    <Suspense fallback={null}>
      <Operator />
      <EnvironmentScene />
      <HostileDrone />
      <Interceptor />
      <GroundTarget />
      <StrikeDrone />
      <HostileBracket />
      <AcquireBracket />
      <OffscreenIndicatorBridge />
      <RadarBridge />
      <PitchLadderBridge />
      <PostFX />
    </Suspense>
  );
}
