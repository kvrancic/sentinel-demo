import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

/**
 * Radar bridge: in-Canvas component that computes blip positions and writes
 * them to store. Outside-Canvas component renders the DOM.
 */

interface BlipState {
  visible: boolean;
  x: number; // -1..1
  y: number; // -1..1
  neutral: boolean;
  kind: "hostile" | "target";
  rangeKm: number;
}

interface RadarState {
  hostile: BlipState;
  target: BlipState;
}

let radarState: RadarState = {
  hostile: { visible: false, x: 0, y: 0, neutral: false, kind: "hostile", rangeKm: 0 },
  target: { visible: false, x: 0, y: 0, neutral: false, kind: "target", rangeKm: 0 },
};
const radarSubscribers = new Set<(s: RadarState) => void>();
function setRadar(s: RadarState) {
  radarState = s;
  for (const sub of radarSubscribers) sub(s);
}

const RADAR_RANGE_M = 250; // edge of radar = 250m

function project(
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  out: { x: number; y: number; rangeKm: number }
): boolean {
  const dx = worldPos.x - camera.position.x;
  const dz = worldPos.z - camera.position.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  out.rangeKm = dist / 1000;
  // Camera yaw
  const yaw = Math.atan2(-camera.getWorldDirection(new THREE.Vector3()).x, -camera.getWorldDirection(new THREE.Vector3()).z);
  // Rotate dx,dz into camera-relative space (radar up = where camera looks)
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  const heading = Math.atan2(fwd.x, -fwd.z);
  const cos = Math.cos(-heading);
  const sin = Math.sin(-heading);
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  out.x = rx / RADAR_RANGE_M;
  out.y = rz / RADAR_RANGE_M;
  void yaw;
  if (dist > RADAR_RANGE_M * 1.1) return false;
  return true;
}

export function RadarBridge() {
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const threat = useDemo((s) => s.threat);

  useFrame(() => {
    const next: RadarState = {
      hostile: { ...radarState.hostile, visible: false },
      target: { ...radarState.target, visible: false },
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
      const out = { x: 0, y: 0, rangeKm: 0 };
      const inRange = project(threat.position, camera, out);
      next.hostile = {
        visible: inRange,
        x: THREE.MathUtils.clamp(out.x, -1, 1),
        y: THREE.MathUtils.clamp(out.y, -1, 1),
        neutral: !!threat.neutralized,
        kind: "hostile",
        rangeKm: out.rangeKm,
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
      const out = { x: 0, y: 0, rangeKm: 0 };
      const inRange = project(TARGET_POSITION, camera, out);
      next.target = {
        visible: inRange,
        x: THREE.MathUtils.clamp(out.x, -1, 1),
        y: THREE.MathUtils.clamp(out.y, -1, 1),
        neutral: phase === "strike_impact",
        kind: "target",
        rangeKm: out.rangeKm,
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
    radarSubscribers.add(sub);
    return () => {
      radarSubscribers.delete(sub);
    };
  }, []);

  const phase = useDemo((s) => s.phase);
  if (phase === "boot" || phase === "endcard") return null;

  // x,y in [-1,1] — radar size 168px, half=84
  const half = 84;
  const blip = (s: BlipState) => {
    if (!s.visible) return null;
    const px = half + s.x * (half - 12);
    const py = half - s.y * (half - 12); // forward = up
    return (
      <div
        className={`blip ${s.kind === "target" ? "target" : ""} ${
          s.neutral ? "neutral" : ""
        }`}
        style={{ left: `${px}px`, top: `${py}px` }}
      />
    );
  };

  return (
    <div className="radar">
      <div className="frame-corner tl" />
      <div className="frame-corner tr" />
      <div className="frame-corner bl" />
      <div className="frame-corner br" />
      <div className="ring r4" />
      <div className="ring r3" />
      <div className="ring r2" />
      <div className="ring" />
      <div className="axis" />
      <div className="axis h" />
      <div className="sweep" />
      <div className="center" />
      {blip(state.hostile)}
      {blip(state.target)}
      <div className="label">
        SCOPE · <span className="km">0.25 KM</span> · 360°
      </div>
    </div>
  );
}
