import { useDemo } from "../state/demoStore";

export function Compass() {
  const heading = useDemo((s) => s.cameraHeadingLabel);
  const deg = useDemo((s) => s.cameraHeadingDeg);
  const offsetPx = -((deg % 45) / 45) * 32;

  return (
    <div className="compass">
      <div className="heading">
        {heading} · {String(Math.round(deg)).padStart(3, "0")}°
      </div>
      <div className="ticks" style={{ transform: `translateX(${offsetPx}px)` }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className={`tick ${i % 4 === 0 ? "major" : ""}`}
            style={{ left: `${i * 16}px` }}
          />
        ))}
      </div>
    </div>
  );
}
