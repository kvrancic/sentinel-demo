import { create } from "zustand";
import * as THREE from "three";

export type Phase =
  | "boot"
  | "ambient"
  | "detect_enter"
  | "detect_hold"
  | "engage_prompt"
  | "engage_fire"
  | "intercept"
  | "neutralized"
  | "calm"
  | "acquire"
  | "deploy_prompt"
  | "deploy_fire"
  | "strike_track"
  | "strike_impact"
  | "resolve"
  | "endcard";

export interface ThreatState {
  id: string;
  position: THREE.Vector3;
  classification: string;
  confidence: number;
  rangeMeters: number;
  active: boolean;
  neutralized: boolean;
}

interface DemoState {
  phase: Phase;
  startedAt: number;
  phaseEnteredAt: number;
  threat: ThreatState | null;
  groundTargetVisible: boolean;
  hostileLocked: boolean;
  acquireLocked: boolean;
  interceptorLaunched: boolean;
  strikeDroneLaunched: boolean;
  pointerLocked: boolean;
  audioReady: boolean;
  showEndcard: boolean;
  cameraHeadingDeg: number;
  cameraHeadingLabel: string;
  hostileOffscreen: { visible: boolean; angle: number };
  acquireOffscreen: { visible: boolean; angle: number };
  begin: () => void;
  setPhase: (phase: Phase) => void;
  setThreat: (threat: ThreatState | null) => void;
  updateThreatPosition: (pos: THREE.Vector3) => void;
  setHostileLocked: (locked: boolean) => void;
  setAcquireLocked: (locked: boolean) => void;
  markInterceptorLaunched: () => void;
  markStrikeLaunched: () => void;
  markNeutralized: () => void;
  setPointerLocked: (locked: boolean) => void;
  setAudioReady: (ready: boolean) => void;
  setCameraHeading: (deg: number, label: string) => void;
  setHostileOffscreen: (v: { visible: boolean; angle: number }) => void;
  setAcquireOffscreen: (v: { visible: boolean; angle: number }) => void;
  reset: () => void;
}

const now = () => performance.now() / 1000;

export const useDemo = create<DemoState>((set, get) => ({
  phase: "boot",
  startedAt: 0,
  phaseEnteredAt: 0,
  threat: null,
  groundTargetVisible: false,
  hostileLocked: false,
  acquireLocked: false,
  interceptorLaunched: false,
  strikeDroneLaunched: false,
  pointerLocked: false,
  audioReady: false,
  showEndcard: false,
  cameraHeadingDeg: 0,
  cameraHeadingLabel: "N",
  hostileOffscreen: { visible: false, angle: 0 },
  acquireOffscreen: { visible: false, angle: 0 },

  begin: () => {
    const t = now();
    set({
      phase: "ambient",
      startedAt: t,
      phaseEnteredAt: t,
      showEndcard: false,
    });
  },

  setPhase: (phase) => {
    set({ phase, phaseEnteredAt: now() });
    if (phase === "endcard") set({ showEndcard: true });
  },

  setThreat: (threat) => set({ threat }),

  updateThreatPosition: (pos) => {
    const t = get().threat;
    if (!t) return;
    set({ threat: { ...t, position: pos.clone() } });
  },

  setHostileLocked: (locked) => set({ hostileLocked: locked }),
  setAcquireLocked: (locked) => set({ acquireLocked: locked }),

  markInterceptorLaunched: () => set({ interceptorLaunched: true }),
  markStrikeLaunched: () => set({ strikeDroneLaunched: true }),

  markNeutralized: () => {
    const t = get().threat;
    if (!t) return;
    set({ threat: { ...t, neutralized: true, active: false } });
  },

  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  setAudioReady: (ready) => set({ audioReady: ready }),
  setCameraHeading: (deg, label) =>
    set({ cameraHeadingDeg: deg, cameraHeadingLabel: label }),
  setHostileOffscreen: (v) => set({ hostileOffscreen: v }),
  setAcquireOffscreen: (v) => set({ acquireOffscreen: v }),

  reset: () => {
    set({
      phase: "boot",
      startedAt: 0,
      phaseEnteredAt: 0,
      threat: null,
      groundTargetVisible: false,
      hostileLocked: false,
      acquireLocked: false,
      interceptorLaunched: false,
      strikeDroneLaunched: false,
      showEndcard: false,
    });
  },
}));

export const phaseElapsed = () => {
  const t = useDemo.getState().phaseEnteredAt;
  if (!t) return 0;
  return now() - t;
};

export const totalElapsed = () => {
  const t = useDemo.getState().startedAt;
  if (!t) return 0;
  return now() - t;
};
