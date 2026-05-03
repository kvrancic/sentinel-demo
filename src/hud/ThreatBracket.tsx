import * as THREE from "three";
import { useThree, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useState } from "react";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

/**
 * Minimal world-anchored markers — just 4 corners around the target
 * with a single label above. No spinning rings, no crosshairs, no clutter.
 */

export function HostileBracket() {
  const threat = useDemo((s) => s.threat);
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const { camera } = useThree();
  const [w, setW] = useState(96);

  useFrame(() => {
    if (!threat) return;
    const dist = camera.position.distanceTo(threat.position);
    setW(Math.max(64, Math.min(180, 9000 / dist)));
  });

  const visible =
    !!threat &&
    (phase === "detect_enter" ||
      phase === "detect_hold" ||
      phase === "engage_prompt" ||
      phase === "engage_fire" ||
      phase === "intercept" ||
      phase === "neutralized");

  if (!visible || !threat) return null;

  return (
    <Html
      position={threat.position.toArray() as [number, number, number]}
      center
      zIndexRange={[10, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        className={`marker shown ${
          threat.neutralized ? "neutralized" : hostileLocked ? "locked" : ""
        }`}
        style={{ "--size": `${w}px` } as React.CSSProperties}
      >
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <div className="label">
          {threat.neutralized ? "NEUTRALIZED" : "HOSTILE"}
        </div>
      </div>
    </Html>
  );
}

export function AcquireBracket() {
  const phase = useDemo((s) => s.phase);
  const acquireLocked = useDemo((s) => s.acquireLocked);
  const { camera } = useThree();
  const [w, setW] = useState(120);

  useFrame(() => {
    const dist = camera.position.distanceTo(TARGET_POSITION);
    setW(Math.max(96, Math.min(220, 9000 / dist)));
  });

  const visible =
    phase === "acquire" ||
    phase === "deploy_prompt" ||
    phase === "deploy_fire" ||
    phase === "strike_track";

  if (!visible) return null;

  const anchor = new THREE.Vector3(
    TARGET_POSITION.x,
    TARGET_POSITION.y + 1.6,
    TARGET_POSITION.z
  );

  return (
    <Html
      position={anchor.toArray() as [number, number, number]}
      center
      zIndexRange={[10, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        className={`marker shown ${acquireLocked ? "locked" : ""}`}
        style={{ "--size": `${w}px` } as React.CSSProperties}
      >
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <div className="label">TARGET</div>
      </div>
    </Html>
  );
}
