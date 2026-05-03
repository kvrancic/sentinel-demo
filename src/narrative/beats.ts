import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useDemo, phaseElapsed } from "../state/demoStore";
import { TIMELINE } from "./timeline";
import { audio } from "../audio/AudioManager";

const HOSTILE_SPAWN = new THREE.Vector3(80, 35, -160);

export function useNarrativeRunner() {
  const lastPhase = useRef<string>("");

  useEffect(() => {
    const tick = () => {
      const s = useDemo.getState();
      const elapsed = phaseElapsed();

      if (s.phase !== lastPhase.current) {
        onPhaseEnter(s.phase);
        lastPhase.current = s.phase;
      }

      switch (s.phase) {
        case "ambient": {
          if (elapsed >= TIMELINE.AMBIENT_HOLD_S) {
            useDemo.getState().setThreat({
              id: "uas-01",
              position: HOSTILE_SPAWN.clone(),
              classification: "UAS · CLASS 1 QUAD",
              confidence: 0.87,
              rangeMeters: Math.round(HOSTILE_SPAWN.length()),
              active: true,
              neutralized: false,
            });
            useDemo.getState().setPhase("detect_enter");
          }
          break;
        }
        case "detect_enter": {
          if (elapsed >= TIMELINE.DETECT_ENTER_S) {
            useDemo.getState().setPhase("detect_hold");
          }
          break;
        }
        case "detect_hold": {
          const locked = useDemo.getState().hostileLocked;
          if (locked && elapsed >= TIMELINE.DETECT_HOLD_MIN_S) {
            useDemo.getState().setPhase("engage_prompt");
          }
          break;
        }
        case "engage_prompt": {
          if (elapsed >= TIMELINE.ENGAGE_AUTOFIRE_S) {
            useDemo.getState().setPhase("engage_fire");
          }
          break;
        }
        case "engage_fire": {
          if (elapsed >= 0.6) {
            useDemo.getState().markInterceptorLaunched();
            useDemo.getState().setPhase("intercept");
          }
          break;
        }
        case "intercept": {
          if (elapsed >= TIMELINE.INTERCEPT_TRAVEL_S) {
            useDemo.getState().markNeutralized();
            audio.play("intercept_puff");
            useDemo.getState().setPhase("neutralized");
          }
          break;
        }
        case "neutralized": {
          if (elapsed >= TIMELINE.NEUTRALIZED_HOLD_S) {
            useDemo.getState().setPhase("calm");
          }
          break;
        }
        case "calm": {
          if (elapsed >= TIMELINE.CALM_S) {
            useDemo.getState().setPhase("acquire");
          }
          break;
        }
        case "acquire": {
          const locked = useDemo.getState().acquireLocked;
          if (locked && elapsed >= TIMELINE.ACQUIRE_HOLD_MIN_S) {
            useDemo.getState().setPhase("deploy_prompt");
          }
          break;
        }
        case "deploy_prompt": {
          if (elapsed >= TIMELINE.DEPLOY_AUTOFIRE_S) {
            useDemo.getState().setPhase("deploy_fire");
          }
          break;
        }
        case "deploy_fire": {
          if (elapsed >= 0.6) {
            useDemo.getState().markStrikeLaunched();
            useDemo.getState().setPhase("strike_track");
          }
          break;
        }
        case "strike_track": {
          if (elapsed >= TIMELINE.STRIKE_TRAVEL_S) {
            audio.play("strike_impact");
            useDemo.getState().setPhase("strike_impact");
          }
          break;
        }
        case "strike_impact": {
          if (elapsed >= TIMELINE.STRIKE_IMPACT_HOLD_S) {
            useDemo.getState().setPhase("resolve");
          }
          break;
        }
        case "resolve": {
          if (elapsed >= TIMELINE.RESOLVE_S) {
            useDemo.getState().setPhase("endcard");
          }
          break;
        }
      }
    };

    const id = setInterval(tick, 50);
    return () => clearInterval(id);
  }, []);
}

function onPhaseEnter(phase: string) {
  switch (phase) {
    case "ambient":
      audio.play("wind_bed", { loop: true });
      audio.play("breath_loop", { loop: true });
      break;
    case "detect_enter":
      audio.play("detection_tone");
      audio.play("drone_whine", { loop: true, spatial: true });
      break;
    case "engage_fire":
      audio.play("voice_engage");
      audio.play("deploy_whoosh");
      break;
    case "neutralized":
      audio.stop("drone_whine");
      audio.play("hud_clear");
      break;
    case "deploy_fire":
      audio.play("voice_deploy");
      audio.play("deploy_whoosh");
      break;
    case "endcard":
      audio.play("hud_clear");
      break;
  }
}

/**
 * Early-engage: as soon as the operator has gaze-locked on the threat
 * (or ground target), Space fires immediately and we jump straight to
 * engage_fire / deploy_fire. No need to wait for the engage_prompt phase.
 *
 * The intermediate detect_hold / acquire / engage_prompt / deploy_prompt
 * phases still run as auto-fallbacks if the operator never engages, but
 * they never block the operator who knows what they're doing.
 */
export function tryEngage() {
  const s = useDemo.getState();
  const hostileFireable =
    s.hostileLocked &&
    !!s.threat &&
    !s.threat.neutralized &&
    (s.phase === "detect_enter" ||
      s.phase === "detect_hold" ||
      s.phase === "engage_prompt");
  if (hostileFireable) {
    s.setPhase("engage_fire");
    return true;
  }
  const acquireFireable =
    s.acquireLocked &&
    (s.phase === "calm" ||
      s.phase === "acquire" ||
      s.phase === "deploy_prompt");
  if (acquireFireable) {
    s.setPhase("deploy_fire");
    return true;
  }
  return false;
}
