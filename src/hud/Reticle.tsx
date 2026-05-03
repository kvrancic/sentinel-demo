import { useDemo } from "../state/demoStore";

export function Reticle() {
  const phase = useDemo((s) => s.phase);
  const hostileLocked = useDemo((s) => s.hostileLocked);
  const acquireLocked = useDemo((s) => s.acquireLocked);
  if (phase === "boot" || phase === "endcard") return null;
  const locked = hostileLocked || acquireLocked;
  return (
    <div className={`reticle ${locked ? "locked" : ""}`}>
      <div className="ring" />
      <div className="dot" />
    </div>
  );
}
