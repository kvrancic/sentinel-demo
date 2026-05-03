import * as THREE from "three";

const v = new THREE.Vector3();

export interface Projected {
  x: number;
  y: number;
  z: number;
  visible: boolean;
}

export function projectToScreen(
  world: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): Projected {
  v.copy(world).project(camera);
  const visible = v.z > -1 && v.z < 1;
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (1 - (v.y * 0.5 + 0.5)) * height,
    z: v.z,
    visible,
  };
}

const fwd = new THREE.Vector3();
const toTarget = new THREE.Vector3();

export function angleBetweenCameraAndPoint(
  camera: THREE.Camera,
  point: THREE.Vector3
): number {
  camera.getWorldDirection(fwd);
  toTarget.copy(point).sub(camera.position).normalize();
  const dot = THREE.MathUtils.clamp(fwd.dot(toTarget), -1, 1);
  return Math.acos(dot);
}
