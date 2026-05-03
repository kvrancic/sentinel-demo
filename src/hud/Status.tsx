import { useEffect, useState } from "react";

export function StatusLeft() {
  return (
    <div className="status-l">
      <span className="name">SENTINEL</span>
      <span>CTL-9 · 0.4-LAB</span>
    </div>
  );
}

export function StatusRight() {
  const [time, setTime] = useState(() => fmt(new Date()));
  useEffect(() => {
    const id = setInterval(() => setTime(fmt(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="status-r">
      <span className="v">{time}</span>
      <span>LINK · 22ms</span>
    </div>
  );
}

function fmt(d: Date) {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function FrameEdge() {
  return (
    <div className="frame-edge">
      <div className="c tl" />
      <div className="c tr" />
      <div className="c bl" />
      <div className="c br" />
    </div>
  );
}
