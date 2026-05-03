import { useDemo } from "../state/demoStore";
import * as THREE from "three";
import { useThree, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useRef, useState } from "react";
import { TARGET_POSITION } from "../scene/GroundTarget";

/**
 * World-anchored threat brackets. Mounted INSIDE the Canvas via drei's
 * <Html> so projection is automatic and follows camera every frame.
 */

export function HostileBracket() {
  const threat = useDemo((s) => s.threat);
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const { camera } = useThree();
  const [tag, setTag] = useState({ range: 0, conf: 0.87 });
  const [width, setWidth] = useState(90);
  const tick = useRef(0);

  useFrame(() => {
    if (!threat) return;
    const dist = camera.position.distanceTo(threat.position);
    const w = Math.max(60, Math.min(180, 8000 / dist));
    setWidth(w);
    tick.current += 1;
    if (tick.current % 6 === 0) {
      setTag({ range: Math.round(dist), conf: threat.confidence });
    }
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
        className={`bracket shown ${
          threat.neutralized
            ? "neutralized"
            : hostileLocked
            ? "locked"
            : ""
        }`}
        style={
          {
            "--w": `${width}px`,
            "--h": `${width}px`,
          } as React.CSSProperties
        }
      >
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <div className="tag">
          <span className="row">{threat.classification}</span>
          <span className="row muted">
            RNG {tag.range}m · CONF {Math.round(tag.conf * 100)}%
          </span>
          {threat.neutralized && (
            <span className="row" style={{ color: "var(--neutral)" }}>
              NEUTRALIZED
            </span>
          )}
        </div>
        {!threat.neutralized && <div className="bar" />}
      </div>
    </Html>
  );
}

export function AcquireBracket() {
  const phase = useDemo((s) => s.phase);
  const acquireLocked = useDemo((s) => s.acquireLocked);
  const { camera } = useThree();
  const [width, setWidth] = useState(120);

  useFrame(() => {
    const dist = camera.position.distanceTo(TARGET_POSITION);
    const w = Math.max(80, Math.min(220, 8000 / dist));
    setWidth(w);
  });

  const visible =
    phase === "acquire" ||
    phase === "deploy_prompt" ||
    phase === "deploy_fire" ||
    phase === "strike_track";

  if (!visible) return null;

  const anchor = new THREE.Vector3(
    TARGET_POSITION.x,
    TARGET_POSITION.y + 1.2,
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
        className={`bracket shown acquire ${acquireLocked ? "locked" : ""}`}
        style={
          {
            "--w": `${width * 1.6}px`,
            "--h": `${width}px`,
          } as React.CSSProperties
        }
      >
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <div className="tag">
          <span className="row">STATIONARY · GROUND VEH</span>
          <span className="row muted">RNG ≈ 120m · NON-PERSON</span>
        </div>
        <div className="bar" />
      </div>
    </Html>
  );
}
