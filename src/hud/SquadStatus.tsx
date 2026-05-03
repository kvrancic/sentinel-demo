export function SquadStatus() {
  return (
    <div className="squad">
      <div className="member">
        <span className="pulse" />
        <span>1-1 · OK</span>
      </div>
      <div className="member">
        <span className="pulse" />
        <span>1-2 · OK</span>
      </div>
      <div className="member">
        <span className="pulse warm" />
        <span>1-3 · OK</span>
      </div>
    </div>
  );
}

export function FrameStamp() {
  return (
    <div className="frame-stamp">
      <div className="id">SENTINEL · CTL-9 · v0.4-lab</div>
      <div>LINK · TAC-MESH · 22ms</div>
      <div>BAT · 91% · OPT</div>
    </div>
  );
}
