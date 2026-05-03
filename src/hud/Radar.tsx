import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

interface BlipState {
  visible: boolean;
  x: number;
  y: number;
  neutral: boolean;
}
interface RadarState {
  hostile: BlipState;
  target: BlipState;
}

let radarState: RadarState = {
  hostile: { visible: false, x: 0, y: 0, neutral: false },
  target:  { visible: false, x: 0, y: 0, neutral: false },
};
const subs = new Set<(s: RadarState) => void>();
function setRadar(s: RadarState) {
  radarState = s;
  for (const sub of subs) sub(s);
}

const RADAR_RANGE_M = 240;

function project(
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  out: { x: number; y: number; visible: boolean }
) {
  const dx = worldPos.x - camera.position.x;
  const dz = worldPos.z - camera.position.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  const heading = Math.atan2(fwd.x, -fwd.z);
  const cos = Math.cos(-heading);
  const sin = Math.sin(-heading);
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  out.x = rx / RADAR_RANGE_M;
  out.y = rz / RADAR_RANGE_M;
  out.visible = dist < RADAR_RANGE_M * 1.05;
}

export function RadarBridge() {
  const { camera } = useThree();
  useFrame(() => {
    const s = useDemo.getState();
    const phase = s.phase;
    const threat = s.threat;

    const next: RadarState = {
      hostile: { visible: false, x: 0, y: 0, neutral: false },
      target:  { visible: false, x: 0, y: 0, neutral: false },
    };

    if (
      threat &&
      (phase === "detect_enter" ||
        phase === "detect_hold" ||
        phase === "engage_prompt" ||
        phase === "engage_fire" ||
        phase === "intercept" ||
        phase === "neutralized")
    ) {
      const o = { x: 0, y: 0, visible: false };
      project(threat.position, camera, o);
      next.hostile = {
        visible: o.visible,
        x: THREE.MathUtils.clamp(o.x, -0.95, 0.95),
        y: THREE.MathUtils.clamp(o.y, -0.95, 0.95),
        neutral: !!threat.neutralized,
      };
    }

    if (
      phase === "calm" ||
      phase === "acquire" ||
      phase === "deploy_prompt" ||
      phase === "deploy_fire" ||
      phase === "strike_track" ||
      phase === "strike_impact"
    ) {
      const o = { x: 0, y: 0, visible: false };
      project(TARGET_POSITION, camera, o);
      next.target = {
        visible: o.visible,
        x: THREE.MathUtils.clamp(o.x, -0.95, 0.95),
        y: THREE.MathUtils.clamp(o.y, -0.95, 0.95),
        neutral: phase === "strike_impact",
      };
    }

    setRadar(next);
  });
  return null;
}

export function Radar() {
  const [state, setState] = useState<RadarState>(radarState);
  useEffect(() => {
    const sub = (s: RadarState) => setState(s);
    subs.add(sub);
    return () => {
      subs.delete(sub);
    };
  }, []);

  const phase = useDemo((s) => s.phase);
  if (phase === "boot" || phase === "endcard") return null;

  const half = 70;
  const blip = (s: BlipState) => {
    if (!s.visible) return null;
    const px = half + s.x * (half - 8);
    const py = half - s.y * (half - 8);
    return (
      <div
        className={`blip ${s.neutral ? "neutral" : ""}`}
        style={{ left: `${px}px`, top: `${py}px` }}
      />
    );
  };

  return (
    <div className="radar">
      <div className="ring r3" />
      <div className="ring r2" />
      <div className="ring" />
      <div className="axis" />
      <div className="axis h" />
      <div className="sweep" />
      <div className="center" />
      {blip(state.hostile)}
      {blip(state.target)}
      <div className="label">240 M · 360°</div>
    </div>
  );
}
