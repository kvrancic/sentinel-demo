import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

/**
 * Two halves:
 *   - The 3D-side computer (mounted in Canvas) writes offscreen state to store
 *   - The DOM-side <ChevronOverlay /> (mounted outside Canvas) renders chevrons
 */

const tmpVec = new THREE.Vector3();
const camFwd = new THREE.Vector3();
const toTarget = new THREE.Vector3();
const camRight = new THREE.Vector3();
const camUp = new THREE.Vector3(0, 1, 0);

interface OffState {
  visible: boolean;
  angle: number;
}

function compute(worldPos: THREE.Vector3, camera: THREE.Camera): OffState {
  tmpVec.copy(worldPos).project(camera);
  const onScreen =
    tmpVec.x > -0.92 &&
    tmpVec.x < 0.92 &&
    tmpVec.y > -0.92 &&
    tmpVec.y < 0.92 &&
    tmpVec.z > -1 &&
    tmpVec.z < 1;
  if (onScreen) return { visible: false, angle: 0 };

  camera.getWorldDirection(camFwd);
  toTarget.copy(worldPos).sub(camera.position).normalize();
  camRight.crossVectors(camFwd, camUp).normalize();
  const xCom = toTarget.dot(camRight);
  const yCom = toTarget.dot(camUp);
  const angle = Math.atan2(yCom, xCom);
  return { visible: true, angle };
}

export function OffscreenIndicatorBridge() {
  const { camera } = useThree();
  const phase = useDemo((s) => s.phase);
  const threat = useDemo((s) => s.threat);

  useFrame(() => {
    const hostileEnabled =
      !!threat &&
      !threat.neutralized &&
      (phase === "detect_enter" ||
        phase === "detect_hold" ||
        phase === "engage_prompt");
    if (hostileEnabled && threat) {
      const next = compute(threat.position, camera);
      const cur = useDemo.getState().hostileOffscreen;
      if (
        next.visible !== cur.visible ||
        Math.abs(next.angle - cur.angle) > 0.04
      ) {
        useDemo.getState().setHostileOffscreen(next);
      }
    } else if (useDemo.getState().hostileOffscreen.visible) {
      useDemo.getState().setHostileOffscreen({ visible: false, angle: 0 });
    }

    const acquireEnabled =
      phase === "calm" || phase === "acquire" || phase === "deploy_prompt";
    if (acquireEnabled) {
      const next = compute(TARGET_POSITION, camera);
      const cur = useDemo.getState().acquireOffscreen;
      if (
        next.visible !== cur.visible ||
        Math.abs(next.angle - cur.angle) > 0.04
      ) {
        useDemo.getState().setAcquireOffscreen(next);
      }
    } else if (useDemo.getState().acquireOffscreen.visible) {
      useDemo.getState().setAcquireOffscreen({ visible: false, angle: 0 });
    }
  });

  return null;
}

export function ChevronOverlay() {
  const hostile = useDemo((s) => s.hostileOffscreen);
  const acquire = useDemo((s) => s.acquireOffscreen);

  return (
    <>
      {hostile.visible && (
        <Chevron angle={hostile.angle} color="var(--amber)" />
      )}
      {acquire.visible && (
        <Chevron angle={acquire.angle} color="var(--cyan)" />
      )}
    </>
  );
}

function Chevron({ angle, color }: { angle: number; color: string }) {
  // angle is in screen-plane math convention: 0 = right, PI/2 = up,
  // PI = left, -PI/2 = down. The SVG arrow's tip points UP by default.
  //
  // Position: place chevron on a circle around screen center, on the
  // side where the off-screen target lies. Screen Y is inverted, so
  // we subtract sin(angle).
  //
  // Rotation: an "up" arrow needs (PI/2 - angle) clockwise rotation to
  // point in `angle` direction. CSS positive rotation is clockwise.
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const radius = Math.min(cx, cy) - 90;
  const x = cx + Math.cos(angle) * radius;
  const y = cy - Math.sin(angle) * radius;
  const rot = Math.PI / 2 - angle;
  return (
    <div
      style={{
        position: "fixed",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}rad)`,
        width: 30,
        height: 30,
        pointerEvents: "none",
        zIndex: 6,
        filter: "drop-shadow(0 0 4px rgba(255, 50, 60, 0.45))",
      }}
    >
      <svg viewBox="0 0 32 32" width="30" height="30">
        <path
          d="M16 5 L26 22 L16 17 L6 22 Z"
          stroke={color}
          strokeWidth={1.6}
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}
