import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";

/**
 * Big, friendly, idiotproof hint at top-center. Tells the viewer what
 * to do at every beat. Designed so a non-technical observer can follow
 * the demo without anyone narrating.
 */
export function HintBanner() {
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const acquireLocked = useDemo((s) => s.acquireLocked);
  const [visible, setVisible] = useState(false);

  // Map phase → message
  let h1 = "";
  let h2 = "";
  let alert = false;

  switch (phase) {
    case "ambient":
      h1 = "MOVE THE MOUSE TO LOOK";
      h2 = "ENVIRONMENT — STAND BY";
      break;
    case "detect_enter":
    case "detect_hold":
      h1 = "HOSTILE DRONE DETECTED";
      h2 = hostileLocked
        ? "WEAPON FREE"
        : "AIM CROSSHAIR AT THE TARGET";
      alert = true;
      break;
    case "engage_prompt":
      h1 = hostileLocked ? "TARGET LOCKED" : "AIM CROSSHAIR AT THE TARGET";
      h2 = hostileLocked ? "PRESS SPACE TO ENGAGE" : "HOLD AIM TO LOCK";
      alert = true;
      break;
    case "engage_fire":
    case "intercept":
      h1 = "INTERCEPTOR DEPLOYED";
      h2 = "TRACKING";
      alert = true;
      break;
    case "neutralized":
      h1 = "THREAT NEUTRALIZED";
      h2 = "";
      break;
    case "calm":
      h1 = "GROUND TARGET DOWNRANGE";
      h2 = "AIM AT VEHICLE TO ACQUIRE";
      break;
    case "acquire":
      h1 = acquireLocked ? "TARGET ACQUIRED" : "AIM AT VEHICLE";
      h2 = acquireLocked ? "PRESS SPACE TO STRIKE" : "HOLD AIM TO LOCK";
      alert = acquireLocked;
      break;
    case "deploy_prompt":
      h1 = acquireLocked ? "TARGET ACQUIRED" : "AIM AT VEHICLE";
      h2 = acquireLocked ? "PRESS SPACE TO STRIKE" : "HOLD AIM TO LOCK";
      alert = acquireLocked;
      break;
    case "deploy_fire":
    case "strike_track":
      h1 = "STRIKE EN ROUTE";
      h2 = "";
      alert = true;
      break;
    case "strike_impact":
      h1 = "TARGET DESTROYED";
      h2 = "";
      break;
    default:
      h1 = "";
  }

  useEffect(() => {
    setVisible(!!h1);
  }, [h1]);

  if (!h1) return null;
  return (
    <div className={`hint-banner ${visible ? "shown" : ""} ${alert ? "alert" : ""}`}>
      <div className="h1">{h1}</div>
      {h2 && <div className="h2">{h2}</div>}
    </div>
  );
}
