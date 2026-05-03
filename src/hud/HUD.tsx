import { Reticle } from "./Reticle";
import { HintBanner } from "./HintBanner";
import { ThreatPanel } from "./ThreatPanel";
import { Banner } from "./Banner";
import { TitleCard } from "./TitleCard";
import { StatusLeft, StatusRight, FrameEdge } from "./Status";
import { Radar } from "./Radar";
import { OffscreenChevron } from "./OffscreenChevron";
import { useDemo } from "../state/demoStore";

/**
 * Modern, idiotproof HUD. Quiet by default; surfaces ONE clear message
 * at a time. World-anchored markers, panel projection bridges, and the
 * radar's frame-bridge live inside the Canvas (Scene.tsx).
 */
export function HUD() {
  const phase = useDemo((s) => s.phase);
  if (phase === "boot") return null;

  return (
    <div className="hud-root">
      <FrameEdge />
      <Radar />
      <HintBanner />
      <Reticle />
      <OffscreenChevron />
      <ThreatPanel />
      <Banner />
      <StatusLeft />
      <StatusRight />
      <TitleCard />
    </div>
  );
}
