import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";

export function TitleCard() {
  const phase = useDemo((s) => s.phase);
  const showEndcard = useDemo((s) => s.showEndcard);
  const [showReplay, setShowReplay] = useState(false);

  useEffect(() => {
    if (phase === "endcard") {
      const t = setTimeout(() => setShowReplay(true), 4000);
      return () => clearTimeout(t);
    }
    setShowReplay(false);
  }, [phase]);

  return (
    <div className={`endcard ${showEndcard ? "shown" : ""}`}>
      <div className="name">SENTINEL</div>
      <div className="underline" />
      <div className="tagline">
        Individual sovereignty over the air above you.
      </div>
      <div className={`replay ${showReplay ? "visible" : ""}`}>
        <kbd>R</kbd> REPLAY
      </div>
    </div>
  );
}
