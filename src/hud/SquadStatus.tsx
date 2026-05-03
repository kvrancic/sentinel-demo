export function SquadStatus() {
  return (
    <div className="squad">
      <div className="header">SQUAD · 1-1</div>
      <div className="row">
        <span className="member">
          <span className="pulse" />
          <span className="name">1-1 OPS</span>
        </span>
        <span className="member">
          <span className="pulse" />
          <span className="name">1-2 OPS</span>
        </span>
        <span className="member">
          <span className="pulse warm" />
          <span className="name">1-3 OPS</span>
        </span>
      </div>
    </div>
  );
}

export function FrameStamp() {
  return (
    <div className="frame-stamp">
      <div className="id">SENTINEL · CTL-9 · 0.4-LAB</div>
      <div>
        LINK · TAC-MESH · <span className="v">22ms</span>
      </div>
      <div>
        PWR · <span className="v">91%</span> · OPT
      </div>
    </div>
  );
}
