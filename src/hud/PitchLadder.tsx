import { useDemo } from "../state/demoStore";
import { useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/**
 * Aviation-style pitch ladder. Bridge inside Canvas reads camera pitch,
 * outside component renders rungs with translateY based on pitch.
 */

let pitchDeg = 0;
const subs = new Set<(p: number) => void>();
function setPitch(p: number) {
  if (Math.abs(p - pitchDeg) > 0.4) {
    pitchDeg = p;
    for (const s of subs) s(p);
  }
}

export function PitchLadderBridge() {
  const { camera } = useThree();
  useFrame(() => {
    const p = (camera.rotation.x * 180) / Math.PI;
    setPitch(p);
  });
  return null;
}

export function PitchLadder() {
  const [pitch, setPitchState] = useState(pitchDeg);
  useEffect(() => {
    const sub = (p: number) => setPitchState(p);
    subs.add(sub);
    return () => {
      subs.delete(sub);
    };
  }, []);

  const phase = useDemo((s) => s.phase);
  if (phase === "boot" || phase === "endcard") return null;

  const rungs = [];
  // Each 5° rung is 28px on screen
  for (let d = -30; d <= 30; d += 5) {
    if (d === 0) continue;
    const offset = d * 5.6;
    // top translates negative; pitch up moves rungs down on screen
    const y = 100 + offset - pitch * 5.6;
    if (y < -10 || y > 210) continue;
    const isMajor = d % 10 === 0;
    rungs.push(
      <div
        key={d}
        className={`rung ${isMajor ? "major" : ""}`}
        style={{ top: `${y}px` }}
      >
        <span className="label l">{Math.abs(d)}</span>
        <span className="label r">{Math.abs(d)}</span>
      </div>
    );
  }

  return <div className="pitch-ladder">{rungs}</div>;
}
