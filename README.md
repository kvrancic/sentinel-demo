# SENTINEL

Soldier-AR counter-drone interactive demo. Three-beat first-person sequence — ambient → defensive intercept → offensive strike — runs in a browser at ~60 fps.

See [`explanation.md`](./explanation.md) for the design brief.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```

Other commands: `npm run build` (production bundle), `npm run typecheck`.

## Controls

- **Mouse** — look around (pointer-locked)
- **Space** — engage / deploy (the moment your reticle locks the target)
- **Esc** — release pointer lock
- **R** — replay (after the end card)

## Layout

```
src/
├── App.tsx                 boot screen + canvas mount + pause overlay
├── main.tsx
├── audio/AudioManager.ts   web-audio synth: wind, breath, drone whine, …
├── narrative/
│   ├── beats.ts            phase state machine + tryEngage()
│   └── timeline.ts         beat durations, gaze-lock thresholds
├── state/demoStore.ts      Zustand store (phase, threat, lock flags)
├── input/controls.ts       Space / R key handlers
├── scene/
│   ├── Scene.tsx           R3F root: env, drones, target, post-fx
│   ├── Environment.tsx     dusk sky + lighting
│   ├── Terrain.tsx         procedural fbm terrain + scatter
│   ├── Operator.tsx        camera rig, breath bob, pointer-lock
│   ├── HostileDrone.tsx    incoming quadcopter
│   ├── Interceptor.tsx     defensive drone + trail
│   ├── GroundTarget.tsx    static vehicle + beacon
│   ├── StrikeDrone.tsx     offensive drone + trail
│   ├── ImpactFX.tsx        intercept / strike puff
│   └── PostFX.tsx          chromatic aberration, bloom, vignette
├── hud/                    DOM overlay HUD (red palette)
└── styles/hud.css
```

## Stack

Vite · React 18 · TypeScript · `@react-three/fiber` + `drei` + `postprocessing` · Zustand · procedurally-synthesized audio (no shipped audio assets).
