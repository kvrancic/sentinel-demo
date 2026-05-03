import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./scene/Scene";
import { HUD } from "./hud/HUD";
import { useDemo } from "./state/demoStore";
import { useNarrativeRunner } from "./narrative/beats";
import { audio } from "./audio/AudioManager";
import { setupGlobalKeyHandlers } from "./input/controls";

export function App() {
  const phase = useDemo((s) => s.phase);
  const pointerLocked = useDemo((s) => s.pointerLocked);
  const audioReady = useDemo((s) => s.audioReady);
  const begin = useDemo((s) => s.begin);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useNarrativeRunner();

  useEffect(() => {
    return setupGlobalKeyHandlers();
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleBegin = () => {
    audio.init();
    audio.resume();
    useDemo.getState().setAudioReady(true);
    const canvas = canvasContainerRef.current?.querySelector("canvas");
    if (canvas) canvas.requestPointerLock();
    begin();
  };

  const handleResume = () => {
    audio.resume();
    const canvas = canvasContainerRef.current?.querySelector("canvas");
    if (canvas) canvas.requestPointerLock();
  };

  return (
    <>
      <div
        ref={canvasContainerRef}
        style={{ position: "fixed", inset: 0, background: "#000" }}
      >
        {mounted && (
          <Canvas
            camera={{ fov: 60, near: 0.1, far: 6000, position: [0, 1.65, 0] }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              stencil: false,
              alpha: false,
            }}
            dpr={[1, 1.4]}
            style={{ background: "#1a0e08" }}
          >
            <Scene />
          </Canvas>
        )}
      </div>

      <HUD />

      {phase === "boot" && (
        <div className="boot" onClick={handleBegin}>
          <div className="corners">
            <div className="c tl" />
            <div className="c tr" />
            <div className="c bl" />
            <div className="c br" />
          </div>
          <div className="badge">COUNTER-UAS · OPERATOR DEMO</div>
          <div className="name">SENTINEL</div>
          <div className="underline" />
          <div className="meta">CTL-9 · 0.4-LAB · DUSK · UNCLASSIFIED</div>
          <div className="begin">▶ INITIATE</div>
          <div className="footer">MOUSE TO LOOK · SPACE TO ENGAGE · ESC TO RELEASE</div>
        </div>
      )}

      {phase !== "boot" && phase !== "endcard" && !pointerLocked && audioReady && (
        <div className="paused" onClick={handleResume}>
          CLICK TO RESUME
        </div>
      )}
    </>
  );
}
