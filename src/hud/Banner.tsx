import { useEffect, useState } from "react";
import { useDemo } from "../state/demoStore";

export function Banner() {
  const phase = useDemo((s) => s.phase);
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    if (phase === "neutralized") {
      setText("NEUTRALIZED");
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1100);
      return () => clearTimeout(t);
    }
    if (phase === "strike_impact") {
      setText("TARGET DESTROYED");
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1300);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return <div className={`banner ${visible ? "shown" : ""}`}>{text}</div>;
}
