import { useDemo } from "../state/demoStore";
import * as THREE from "three";
import { useThree, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useRef, useState } from "react";
import { TARGET_POSITION } from "../scene/GroundTarget";

export function HostileBracket() {
  const threat = useDemo((s) => s.threat);
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const { camera } = useThree();
  const [tag, setTag] = useState({
    range: 0,
    conf: 0.87,
    speed: 0,
    bearing: 0,
  });
  const [width, setWidth] = useState(90);
  const tick = useRef(0);
  const lastPos = useRef<THREE.Vector3 | null>(null);

  useFrame((_, dt) => {
    if (!threat) return;
    const dist = camera.position.distanceTo(threat.position);
    const w = Math.max(72, Math.min(220, 11000 / dist));
    setWidth(w);
    tick.current += 1;
    if (tick.current % 6 === 0) {
      let speed = tag.speed;
      if (lastPos.current) {
        speed = lastPos.current.distanceTo(threat.position) / Math.max(dt, 1e-4);
      }
      lastPos.current = threat.position.clone();
      const dx = threat.position.x - camera.position.x;
      const dz = threat.position.z - camera.position.z;
      const bearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
      setTag({
        range: Math.round(dist),
        conf: threat.confidence,
        speed: Math.round(speed),
        bearing: Math.round(bearing),
      });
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
        <div className="ring" />
        <span className="crosshair-h" />
        <span className="crosshair-v" />
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <span className="tick-pip t" />
        <span className="tick-pip b" />
        <span className="tick-pip l" />
        <span className="tick-pip r" />
        <div className="tag">
          <span className="row id">{threat.id.toUpperCase()} · {threat.classification}</span>
          <span className="row">
            RNG <b style={{ color: "var(--red-bright)" }}>{tag.range}m</b> · BRG {String(tag.bearing).padStart(3,"0")}°
          </span>
          <span className="row muted">
            VEL {tag.speed}m/s · CONF {Math.round(tag.conf * 100)}%
          </span>
          {hostileLocked && !threat.neutralized && (
            <span className="row alert">▶ LOCK · WEAPONS HOT</span>
          )}
          {threat.neutralized && (
            <span className="row" style={{ color: "var(--neutral)" }}>NEUTRALIZED</span>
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
  const [range, setRange] = useState(0);

  useFrame(() => {
    const dist = camera.position.distanceTo(TARGET_POSITION);
    const w = Math.max(110, Math.min(260, 11000 / dist));
    setWidth(w);
    if (Math.random() < 0.1) setRange(Math.round(dist));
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
        <div className="ring" />
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />
        <span className="tick-pip t" />
        <span className="tick-pip b" />
        <span className="tick-pip l" />
        <span className="tick-pip r" />
        <div className="tag">
          <span className="row id">GND-04 · LIGHT TECH · STATIC</span>
          <span className="row">RNG <b style={{ color: "var(--red-bright)" }}>{range}m</b> · NON-PERSON</span>
          <span className="row muted">SIGNATURE · MUNITION-PERMITTED</span>
          {acquireLocked && (
            <span className="row alert">▶ LOCK · STRIKE AUTH</span>
          )}
        </div>
        <div className="bar" />
      </div>
    </Html>
  );
}
