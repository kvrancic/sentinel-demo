import { useDemo } from "../state/demoStore";

export function Telemetry() {
  const threat = useDemo((s) => s.threat);
  const phase = useDemo((s) => s.phase);

  const hostileActive =
    threat &&
    !threat.neutralized &&
    (phase === "detect_enter" ||
      phase === "detect_hold" ||
      phase === "engage_prompt" ||
      phase === "engage_fire" ||
      phase === "intercept");

  return (
    <div className="telemetry">
      {/* Sensors */}
      <Tile header="SENSORS · ACTIVE">
        <Row k="EO·IR" v="ONLINE" />
        <Row k="RF" v="SCAN" />
        <Row k="ACOUSTIC" v="ARRAY 4/4" />
        <Row k="LRF" v="STBY" />
      </Tile>

      {/* Threat board */}
      <Tile header={hostileActive ? "TRACK · UAS-01" : "TRACK · NIL"}>
        {hostileActive && threat ? (
          <>
            <Row k="CLASS" v={threat.classification.replace("UAS · ", "")} alert />
            <Row k="CONF" v={`${Math.round(threat.confidence * 100)}%`} />
            <Row k="HOSTILE" v="CONFIRMED" alert />
            <Row k="TTI" v="< 6.0s" warn />
          </>
        ) : (
          <>
            <Row k="STATUS" v="CLEAR" />
            <Row k="HISTORY" v="2 · 2H" />
          </>
        )}
      </Tile>

      {/* Loadout */}
      <Tile header="LOADOUT · CHEST + SHOULDER">
        <Row k="INTERCEPT" v="2 / 2" />
        <Row k="STRIKE" v="1 / 1" />
        <Row k="DECOY" v="3 / 3" />
        <Row k="MAGAZINE" v="OPS" />
      </Tile>
    </div>
  );
}

function Tile({
  header,
  children,
}: {
  header: string;
  children: React.ReactNode;
}) {
  return (
    <div className="tile">
      <div className="corners">
        <div className="c1" />
      </div>
      <div className="tile-header">
        <span>{header}</span>
        <span className="led" />
      </div>
      {children}
    </div>
  );
}

function Row({
  k,
  v,
  alert,
  warn,
}: {
  k: string;
  v: string;
  alert?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="row">
      <span className="k">{k}</span>
      <span className={`v ${alert ? "alert" : ""} ${warn ? "warn" : ""}`}>{v}</span>
    </div>
  );
}
