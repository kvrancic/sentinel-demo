import { useDemo } from "../state/demoStore";

export function GazeReticle() {
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const acquireLocked = useDemo((s) => s.acquireLocked);

  if (phase === "boot" || phase === "endcard") return null;

  const showLocked = hostileLocked || acquireLocked;
  return (
    <div className={`gaze-reticle ${showLocked ? "locked" : ""}`}>
      <div className="ring2" />
      <span className="h" />
      <span className="v" />
      <span className="dot" />
    </div>
  );
}
