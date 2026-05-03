export function SquadStatus() {
  return (
    <div className="squad">
      <div className="header">SQUAD · 1-1 · INTEGRITY</div>
      <Member id="1-1" status="OPS" pct={94} />
      <Member id="1-2" status="OPS" pct={88} />
      <Member id="1-3" status="OPS" pct={91} warm />
      <Member id="1-4" status="LOW" pct={42} warn />
    </div>
  );
}

function Member({
  id,
  status,
  pct,
  warm,
  warn,
}: {
  id: string;
  status: string;
  pct: number;
  warm?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="member">
      <span className={`pulse ${warm ? "warm" : ""}`} />
      <span className="name">{id}</span>
      <span className="bar">
        <span className="fill" style={{ width: `${pct}%` }} />
      </span>
      <span className={`status ${warn ? "warn" : ""}`}>{status}</span>
    </div>
  );
}

export function SystemBar() {
  return (
    <div className="system-bar">
      <div className="row">
        <span className="badge">UNCLAS</span>
        <span className="key">SENTINEL · CTL-9</span>
      </div>
      <div className="row">
        <span className="key">LINK</span>
        <span className="v">TAC-MESH · 22ms</span>
      </div>
      <div className="row">
        <span className="key">PWR</span>
        <span className="v">91% · OPT</span>
      </div>
      <div className="row">
        <span className="key">EW</span>
        <span className="v">CLEAR</span>
      </div>
    </div>
  );
}
