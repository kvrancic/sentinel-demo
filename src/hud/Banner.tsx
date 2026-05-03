import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";

export function Banner() {
  const phase = useDemo((s) => s.phase);
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState("");
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (phase === "neutralized") {
      setText("● NEUTRALIZED");
      setMuted(true);
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1300);
      return () => clearTimeout(t);
    }
    if (phase === "strike_impact") {
      setText("◆ TARGET DESTROYED");
      setMuted(false);
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return (
    <div className={`banner ${visible ? "shown" : ""} ${muted ? "muted" : ""}`}>
      {text}
    </div>
  );
}
