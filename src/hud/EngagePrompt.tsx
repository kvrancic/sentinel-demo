import { useDemo } from "../state/demoStore";

export function EngagePrompt() {
  const phase = useDemo((s) => s.phase);
  const fired =
    phase === "engage_fire" ||
    phase === "deploy_fire" ||
    phase === "intercept" ||
    phase === "strike_track";

  const showEngage = phase === "engage_prompt" || phase === "engage_fire";
  const showDeploy = phase === "deploy_prompt" || phase === "deploy_fire";

  if (!showEngage && !showDeploy) return null;

  const label = showDeploy ? "DEPLOY" : "ENGAGE";
  const xmitLabel = showDeploy ? "STRIKE-MUNITION · ARMED" : "INTERCEPTOR · ARMED";

  return (
    <div className="engage-prompt shown">
      {fired ? (
        <div className="waveform" aria-hidden>
          {Array.from({ length: 10 }).map((_, i) => (
            <div className="bar" key={i} />
          ))}
          <span className="label">▷ TX · COMMAND ACK</span>
        </div>
      ) : (
        <>
          <div className="label">{label}</div>
          <div className="key">
            <kbd>SPACE</kbd> CONFIRM · {xmitLabel}
          </div>
        </>
      )}
    </div>
  );
}
