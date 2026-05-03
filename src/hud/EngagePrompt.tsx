import { useDemo } from "../state/demoStore";

/**
 * Visible the moment the operator gaze-locks on a threat OR target —
 * not just during the scripted prompt phases. Pressing Space at any
 * point fires immediately (see narrative/beats.ts → tryEngage).
 */
export function EngagePrompt() {
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const acquireLocked = useDemo((s) => s.acquireLocked);
  const threat = useDemo((s) => s.threat);

  const fired =
    phase === "engage_fire" ||
    phase === "deploy_fire" ||
    phase === "intercept" ||
    phase === "strike_track";

  const hostileWindow =
    !!threat &&
    !threat.neutralized &&
    (phase === "detect_enter" ||
      phase === "detect_hold" ||
      phase === "engage_prompt" ||
      phase === "engage_fire");
  const groundWindow =
    phase === "calm" ||
    phase === "acquire" ||
    phase === "deploy_prompt" ||
    phase === "deploy_fire";

  const showEngage = hostileWindow && (hostileLocked || phase === "engage_fire");
  const showDeploy = groundWindow && (acquireLocked || phase === "deploy_fire");

  if (!showEngage && !showDeploy) return null;

  const label = showDeploy ? "DEPLOY" : "ENGAGE";
  const sub = showDeploy ? "STRIKE-MUNITION ARMED" : "INTERCEPTOR ARMED";

  return (
    <div className="engage-prompt shown">
      {fired ? (
        <div className="transmit">
          <div className="waveform" aria-hidden>
            {Array.from({ length: 10 }).map((_, i) => (
              <div className="bar" key={i} />
            ))}
          </div>
          <div className="tx-label">▷ TX · COMMAND ACK</div>
        </div>
      ) : (
        <>
          <div className="label">{label}</div>
          <div className="sub">{sub}</div>
          <div className="key">
            <kbd>SPACE</kbd>
            <span>CONFIRM</span>
          </div>
        </>
      )}
    </div>
  );
}
