import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

interface OffState {
  visible: boolean;
  angle: number;
  alert: boolean;
}

let hostile: OffState = { visible: false, angle: 0, alert: true };
let acquire: OffState = { visible: false, angle: 0, alert: false };
const subs = new Set<() => void>();
function pushUpdate() { for (const s of subs) s(); }

const tmpVec = new THREE.Vector3();
const camFwd = new THREE.Vector3();
const toTarget = new THREE.Vector3();
const camRight = new THREE.Vector3();
const camUp = new THREE.Vector3(0, 1, 0);

function compute(world: THREE.Vector3, camera: THREE.Camera): { visible: boolean; angle: number } {
  tmpVec.copy(world).project(camera);
  const onScreen =
    tmpVec.x > -0.85 && tmpVec.x < 0.85 &&
    tmpVec.y > -0.85 && tmpVec.y < 0.85 &&
    tmpVec.z > -1 && tmpVec.z < 1;
  if (onScreen) return { visible: false, angle: 0 };
  camera.getWorldDirection(camFwd);
  toTarget.copy(world).sub(camera.position).normalize();
  camRight.crossVectors(camFwd, camUp).normalize();
  const x = toTarget.dot(camRight);
  const y = toTarget.dot(camUp);
  return { visible: true, angle: Math.atan2(y, x) };
}

export function OffscreenChevronBridge() {
  const { camera } = useThree();

  useFrame(() => {
    const s = useDemo.getState();
    const phase = s.phase;
    const threat = s.threat;

    const showHostile =
      threat &&
      !threat.neutralized &&
      (phase === "detect_enter" ||
        phase === "detect_hold" ||
        phase === "engage_prompt");
    if (showHostile && threat) {
      const next = compute(threat.position, camera);
      if (next.visible !== hostile.visible || Math.abs(next.angle - hostile.angle) > 0.04) {
        hostile = { ...next, alert: true };
        pushUpdate();
      }
    } else if (hostile.visible) {
      hostile = { visible: false, angle: 0, alert: true };
      pushUpdate();
    }

    const showAcquire =
      phase === "calm" || phase === "acquire" || phase === "deploy_prompt";
    if (showAcquire) {
      const next = compute(TARGET_POSITION, camera);
      if (next.visible !== acquire.visible || Math.abs(next.angle - acquire.angle) > 0.04) {
        acquire = { ...next, alert: false };
        pushUpdate();
      }
    } else if (acquire.visible) {
      acquire = { visible: false, angle: 0, alert: false };
      pushUpdate();
    }
  });

  return null;
}

export function OffscreenChevron() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const sub = () => setTick((t) => t + 1);
    subs.add(sub);
    return () => {
      subs.delete(sub);
    };
  }, []);
  return (
    <>
      {hostile.visible && <Chevron angle={hostile.angle} alert />}
      {acquire.visible && <Chevron angle={acquire.angle} />}
    </>
  );
}

function Chevron({ angle, alert }: { angle: number; alert?: boolean }) {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const radius = Math.min(cx, cy) - 90;
  const x = cx + Math.cos(angle) * radius;
  const y = cy - Math.sin(angle) * radius;
  const rot = -angle - Math.PI / 2;
  const color = alert ? "var(--red)" : "var(--white)";
  return (
    <div
      className="offscreen-chevron"
      style={{
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}rad)`,
      }}
    >
      <svg className="arrow" viewBox="0 0 32 32">
        <path
          d="M16 6 L26 22 L16 17 L6 22 Z"
          stroke={color}
          strokeWidth={2}
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
