import { useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useDemo } from "../state/demoStore";
import { TARGET_POSITION } from "../scene/GroundTarget";

/**
 * Bottom-center hero callout. Shows ONE active target at a time with
 * big readable type, and the action prompt directly below it.
 *
 * The frame-rate-driven distance update lives in a small bridge that
 * writes to local state at ~5Hz so the panel doesn't churn.
 */

interface PanelData {
  visible: boolean;
  kind: "hostile" | "ground" | null;
  title: string;
  meta: string;
  rangeM: number;
  alert: boolean;
  neutral: boolean;
  prompt: "engage" | "deploy" | "transmitting" | null;
}

let cur: PanelData = {
  visible: false,
  kind: null,
  title: "",
  meta: "",
  rangeM: 0,
  alert: false,
  neutral: false,
  prompt: null,
};
const subs = new Set<(p: PanelData) => void>();
function setData(d: PanelData) {
  cur = d;
  for (const s of subs) s(d);
}

export function ThreatPanelBridge() {
  const { camera } = useThree();
  const lastUpdate = { t: 0 };

  useFrame((state) => {
    if (state.clock.elapsedTime - lastUpdate.t < 0.15) return;
    lastUpdate.t = state.clock.elapsedTime;

    const s = useDemo.getState();
    const next = computePanel(s, camera.position);
    if (
      next.visible !== cur.visible ||
      next.kind !== cur.kind ||
      next.title !== cur.title ||
      next.meta !== cur.meta ||
      next.rangeM !== cur.rangeM ||
      next.alert !== cur.alert ||
      next.neutral !== cur.neutral ||
      next.prompt !== cur.prompt
    ) {
      setData(next);
    }
  });
  return null;
}

function computePanel(
  s: ReturnType<typeof useDemo.getState>,
  cameraPos: import("three").Vector3
): PanelData {
  const phase = s.phase;
  const threat = s.threat;
  const hostileShowing =
    threat &&
    (phase === "detect_enter" ||
      phase === "detect_hold" ||
      phase === "engage_prompt" ||
      phase === "engage_fire" ||
      phase === "intercept" ||
      phase === "neutralized");
  if (hostileShowing && threat) {
    const range = Math.round(cameraPos.distanceTo(threat.position));
    let prompt: PanelData["prompt"] = null;
    if (phase === "engage_prompt" && s.hostileLocked) prompt = "engage";
    if (phase === "engage_fire" || phase === "intercept") prompt = "transmitting";
    return {
      visible: true,
      kind: "hostile",
      title: "HOSTILE DRONE",
      meta: `CLASS 1 QUAD · CONF ${Math.round(threat.confidence * 100)}%`,
      rangeM: range,
      alert: !threat.neutralized,
      neutral: !!threat.neutralized,
      prompt,
    };
  }

  const groundShowing =
    phase === "calm" ||
    phase === "acquire" ||
    phase === "deploy_prompt" ||
    phase === "deploy_fire" ||
    phase === "strike_track" ||
    phase === "strike_impact";
  if (groundShowing) {
    const range = Math.round(cameraPos.distanceTo(TARGET_POSITION));
    let prompt: PanelData["prompt"] = null;
    if (phase === "deploy_prompt" && s.acquireLocked) prompt = "deploy";
    if (phase === "deploy_fire" || phase === "strike_track") prompt = "transmitting";
    return {
      visible: phase !== "strike_impact",
      kind: "ground",
      title: "GROUND TARGET",
      meta: "STATIC · LIGHT VEHICLE · NON-PERSON",
      rangeM: range,
      alert: s.acquireLocked && phase !== "strike_impact",
      neutral: phase === "strike_impact",
      prompt,
    };
  }

  return {
    visible: false,
    kind: null,
    title: "",
    meta: "",
    rangeM: 0,
    alert: false,
    neutral: false,
    prompt: null,
  };
}

export function ThreatPanel() {
  const [data, setLocal] = useState<PanelData>(cur);
  useEffect(() => {
    const sub = (d: PanelData) => setLocal(d);
    subs.add(sub);
    return () => {
      subs.delete(sub);
    };
  }, []);

  if (!data.visible) return null;

  return (
    <div
      className={`threat-panel shown ${data.alert ? "alert" : ""} ${
        data.neutral ? "neutral" : ""
      }`}
    >
      <div className="threat-card">
        <div className="icon" />
        <div className="body">
          <div className="title">{data.title}</div>
          <div className="meta">{data.meta}</div>
        </div>
        <div className="range">
          {data.rangeM}
          <span className="unit">M</span>
        </div>
      </div>

      {data.prompt && (
        <Action prompt={data.prompt} kind={data.kind || "hostile"} />
      )}
    </div>
  );
}

function Action({
  prompt,
  kind,
}: {
  prompt: "engage" | "deploy" | "transmitting";
  kind: "hostile" | "ground";
}) {
  if (prompt === "transmitting") {
    return (
      <div className="action fired">
        <div className="waveform">
          {Array.from({ length: 8 }).map((_, i) => (
            <span className="bar" key={i} />
          ))}
        </div>
        <div className="hint">TRANSMITTING</div>
      </div>
    );
  }
  const verb = prompt === "deploy" ? "DEPLOY STRIKE" : "ENGAGE";
  return (
    <div className="action">
      <div className="key-row">
        <kbd>SPACE</kbd>
        <div className="verb">{verb}</div>
      </div>
      <div className="hint">
        {kind === "ground" ? "MUNITION ARMED" : "INTERCEPTOR ARMED"}
      </div>
    </div>
  );
}
