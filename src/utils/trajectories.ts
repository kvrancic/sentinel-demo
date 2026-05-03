import * as THREE from "three";

export class HostileTrajectory {
  private start: THREE.Vector3;
  private end: THREE.Vector3;
  private control: THREE.Vector3;
  private duration: number;

  constructor(start: THREE.Vector3, end: THREE.Vector3, duration = 18) {
    this.start = start.clone();
    this.end = end.clone();
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 6;
    this.control = mid;
    this.duration = duration;
  }

  // Simple quadratic bezier with subtle vertical bob.
  positionAt(t: number, out: THREE.Vector3, time = 0) {
    const u = THREE.MathUtils.clamp(t / this.duration, 0, 1);
    const a = new THREE.Vector3().lerpVectors(this.start, this.control, u);
    const b = new THREE.Vector3().lerpVectors(this.control, this.end, u);
    out.lerpVectors(a, b, u);
    // very gentle hover wobble
    out.y += Math.sin(time * 4.1) * 0.18 + Math.sin(time * 2.7) * 0.12;
    out.x += Math.sin(time * 1.3) * 0.05;
  }
}

export function leadInterceptPosition(
  threatNow: THREE.Vector3,
  threatPrev: THREE.Vector3,
  interceptorPos: THREE.Vector3,
  interceptorSpeed: number,
  dt: number
): THREE.Vector3 {
  const v = threatNow.clone().sub(threatPrev).divideScalar(Math.max(dt, 1e-4));
  const dist = threatNow.distanceTo(interceptorPos);
  const eta = dist / Math.max(interceptorSpeed, 1);
  return threatNow.clone().add(v.multiplyScalar(eta * 0.6));
}
