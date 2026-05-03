import { Compass } from "./Compass";
import { SquadStatus, FrameStamp } from "./SquadStatus";
import { GazeReticle } from "./GazeReticle";
import { EngagePrompt } from "./EngagePrompt";
import { Banner } from "./Banner";
import { TitleCard } from "./TitleCard";
import { ChevronOverlay } from "./OffscreenIndicator";
import { useDemo } from "../state/demoStore";

/**
 * 2D, screen-space HUD. Mounted as DOM overlay outside Canvas.
 * World-anchored brackets live inside the Canvas (see ThreatBracket.tsx).
 */
export function HUD() {
  const phase = useDemo((s) => s.phase);
  if (phase === "boot") return null;

  return (
    <div className="hud-root">
      <Compass />
      <SquadStatus />
      <FrameStamp />
      <GazeReticle />
      <ChevronOverlay />
      <EngagePrompt />
      <Banner />
      <TitleCard />
    </div>
  );
}
