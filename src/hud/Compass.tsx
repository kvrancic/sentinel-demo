import type { ReactElement } from "react";
import { useDemo } from "../state/demoStore";

const TICK_W = 18;
const STRIP_W = 360;
const HALF_W = STRIP_W / 2;

const LABELS: Record<number, string> = {
  0: "N", 45: "NE", 90: "E", 135: "SE",
  180: "S", 225: "SW", 270: "W", 315: "NW",
};

export function Compass() {
  const heading = useDemo((s) => s.cameraHeadingLabel);
  const deg = useDemo((s) => s.cameraHeadingDeg);

  // Ticks every 5°; render a wide strip and translate it so the
  // current heading sits at the centre. Range covers ±180° around current.
  const ticks: ReactElement[] = [];
  for (let d = -180; d <= 540; d += 5) {
    const x = (d / 5) * TICK_W;
    const isMajor = d % 45 === 0;
    ticks.push(
      <div
        key={`t-${d}`}
        className={`tick ${isMajor ? "major" : ""}`}
        style={{ left: `${x}px` }}
      />
    );
    if (isMajor) {
      const norm = ((d % 360) + 360) % 360;
      const label = LABELS[norm];
      if (label) {
        ticks.push(
          <div
            key={`l-${d}`}
            className="tick label"
            style={{ left: `${x}px`, top: "0" }}
          >
            {label}
          </div>
        );
      }
    }
  }

  // strip translated so degree=heading aligns at center
  const offsetPx = -(deg / 5) * TICK_W + HALF_W;

  return (
    <div className="compass">
      <div className="heading">
        {heading} · {String(Math.round(deg)).padStart(3, "0")}°
      </div>
      <div className="ticks-wrap">
        <div
          className="ticks"
          style={{
            transform: `translateX(${offsetPx}px)`,
            width: `${STRIP_W * 4}px`,
          }}
        >
          {ticks}
        </div>
      </div>
      <div className="pointer" />
    </div>
  );
}
