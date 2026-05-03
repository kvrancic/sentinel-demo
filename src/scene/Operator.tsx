import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDemo } from "../state/demoStore";
import { audio } from "../audio/AudioManager";

const HEAD_HEIGHT = 1.65;

export function Operator() {
  const { camera, gl } = useThree();
  const yawRef = useRef(0);
  const pitchRef = useRef(0.04);
  const prevTime = useRef(0);
  const fwdVec = useRef(new THREE.Vector3());
  const lastHeadingPush = useRef(0);

  useEffect(() => {
    camera.position.set(0, HEAD_HEIGHT, 0);
    camera.rotation.order = "YXZ";

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== gl.domElement) return;
      const sens = 0.0022;
      yawRef.current -= e.movementX * sens;
      pitchRef.current -= e.movementY * sens;
      // Allow looking up further than down — tactical/sky bias
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current,
        -Math.PI / 3,
        Math.PI / 2.5
      );
    };

    const onLockChange = () => {
      const locked = document.pointerLockElement === gl.domElement;
      useDemo.getState().setPointerLocked(locked);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onLockChange);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onLockChange);
    };
  }, [camera, gl]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    prevTime.current = t;

    // breath bob — subtle vertical sway, ~0.25Hz
    const bobY = Math.sin(t * 1.55) * 0.012;
    const bobX = Math.sin(t * 0.6) * 0.004;
    const bobRoll = Math.sin(t * 0.6) * 0.004;

    camera.position.y = HEAD_HEIGHT + bobY;
    camera.position.x = bobX;

    // smooth toward target yaw/pitch (very mild damping for crispness)
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = bobRoll;

    // Update audio listener every frame
    camera.getWorldDirection(fwdVec.current);
    audio.setListenerPosition(camera.position, fwdVec.current);

    // Throttled heading push to store (5Hz)
    if (t - lastHeadingPush.current > 0.2) {
      lastHeadingPush.current = t;
      let yawDeg = (-yawRef.current * 180) / Math.PI;
      yawDeg = ((yawDeg % 360) + 360) % 360;
      const idx = Math.round(yawDeg / 45) % 8;
      const labels = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
      useDemo.getState().setCameraHeading(yawDeg, labels[idx]);
    }

    void dt;
  });

  return null;
}
