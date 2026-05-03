import { Compass } from "./Compass";
import { SquadStatus, SystemBar } from "./SquadStatus";
import { GazeReticle } from "./GazeReticle";
import { EngagePrompt } from "./EngagePrompt";
import { Banner } from "./Banner";
import { TitleCard } from "./TitleCard";
import { ChevronOverlay } from "./OffscreenIndicator";
import { Radar } from "./Radar";
import { Telemetry } from "./Telemetry";
import { ThreatDatabase } from "./ThreatDatabase";
import { PitchLadder } from "./PitchLadder";
import {
  FrameBorder,
  HexGrid,
  Scanlines,
  ScanSweep,
} from "./FrameOverlays";
import { useDemo } from "../state/demoStore";

/**
 * 2D, screen-space HUD. Mounted as DOM overlay outside Canvas.
 * World-anchored brackets and projection-bridges live inside the Canvas.
 */
export function HUD() {
  const phase = useDemo((s) => s.phase);
  if (phase === "boot") return null;

  return (
    <div className="hud-root">
      <HexGrid />
      <Scanlines />
      <ScanSweep />
      <FrameBorder />
      <PitchLadder />
      <Compass />
      <SquadStatus />
      <SystemBar />
      <ThreatDatabase />
      <Telemetry />
      <Radar />
      <GazeReticle />
      <ChevronOverlay />
      <EngagePrompt />
      <Banner />
      <TitleCard />
    </div>
  );
}
