import type { ReactElement } from "react";
import { useDemo } from "../state/demoStore";

const labelEvery = 45; // degrees
const TICK_W = 16;
const STRIP_W = 360;

export function Compass() {
  const heading = useDemo((s) => s.cameraHeadingLabel);
  const deg = useDemo((s) => s.cameraHeadingDeg);
  const offsetPx = -(((deg % 360) / 360) * (TICK_W * (360 / 5)));

  const ticks = [] as ReactElement[];
  for (let d = -180; d <= 540; d += 5) {
    const x = (d / 5) * TICK_W;
    const isMajor = d % labelEvery === 0;
    const labels: Record<number, string> = {
      0: "N", 45: "NE", 90: "E", 135: "SE",
      180: "S", 225: "SW", 270: "W", 315: "NW",
    };
    const norm = ((d % 360) + 360) % 360;
    const label = isMajor ? labels[norm] : undefined;
    ticks.push(
      <div
        key={d}
        className={`tick ${isMajor ? "major" : ""}`}
        style={{ left: `${x}px` }}
      />
    );
    if (label) {
      ticks.push(
        <div
          key={`l-${d}`}
          className="tick label"
          style={{ left: `${x}px`, top: "12px", height: "auto" }}
        >
          {label}
        </div>
      );
    }
  }

  return (
    <div className="compass">
      <div className="heading">
        {heading} · {String(Math.round(deg)).padStart(3, "0")}°
      </div>
      <div className="ticks-wrap">
        <div
          className="ticks"
          style={{
            transform: `translateX(${offsetPx + STRIP_W / 2}px)`,
            width: `${STRIP_W * 4}px`,
          }}
        >
          {ticks}
        </div>
        <div className="center-marker" />
      </div>
    </div>
  );
}
