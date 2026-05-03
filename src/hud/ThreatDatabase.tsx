/**
 * Scrolling threat-database panel. Static feed of look-alike entries that
 * makes the UI feel "live." Uses two copies of the list so the rail loops.
 */
const ENTRIES = [
  { id: "UAS-A032", meta: "QUAD · 1.2KG · 180m" },
  { id: "UAS-B114", meta: "WING · 3.4KG · 0.6km", warn: true },
  { id: "UAS-A054", meta: "QUAD · 0.9KG · 240m" },
  { id: "UAS-C201", meta: "ROTOR · 6.8KG · 1.1km" },
  { id: "UAS-A089", meta: "QUAD · 1.0KG · 90m", warn: true },
  { id: "UAS-A102", meta: "QUAD · 1.3KG · 320m" },
  { id: "UAS-D044", meta: "FPV · 0.7KG · 60m", warn: true },
  { id: "UAS-A067", meta: "QUAD · 1.1KG · 410m" },
  { id: "UAS-B210", meta: "WING · 2.9KG · 0.9km" },
  { id: "UAS-C133", meta: "ROTOR · 4.2KG · 0.7km" },
];

export function ThreatDatabase() {
  return (
    <div className="tdb">
      <div className="header">
        <span>UAS · 96HR FEED</span>
        <span className="led" />
      </div>
      <div className="scroller">
        <div className="rail">
          {[...ENTRIES, ...ENTRIES].map((e, i) => (
            <div className={`line ${e.warn ? "warn" : ""}`} key={i}>
              <span className="id">{e.id}</span>
              <span className="meta">{e.meta}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
