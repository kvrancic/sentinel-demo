/**
 * Static visor-style overlays: corner brackets, hex grid, scanlines,
 * scanning sweep band. All purely decorative, no logic.
 */
export function FrameBorder() {
  return (
    <div className="frame-border">
      <div className="corner tl" />
      <div className="corner tr" />
      <div className="corner bl" />
      <div className="corner br" />
      <div className="seg t" />
      <div className="seg b" />
      <div className="seg l" />
      <div className="seg r" />
    </div>
  );
}

export function HexGrid() {
  return <div className="hex-grid" />;
}

export function Scanlines() {
  return <div className="scanlines" />;
}

export function ScanSweep() {
  return <div className="scan-sweep" />;
}
