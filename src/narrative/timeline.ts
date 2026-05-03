export const TIMELINE = {
  // Beat 1 — ambient. Gives viewer time to feel grounded and present.
  AMBIENT_HOLD_S: 18,

  // Beat 2 — detection + intercept.
  DETECT_ENTER_S: 1.6,
  DETECT_HOLD_MIN_S: 6.0,        // wait at least this long before allowing engage
  ENGAGE_AUTOFIRE_S: 7.0,        // if no key press, system fires anyway
  ENGAGE_FIRE_S: 0.6,            // voice cue + interceptor deploy
  INTERCEPT_TRAVEL_S: 2.2,
  NEUTRALIZED_HOLD_S: 1.2,

  // Decompression
  CALM_S: 7.0,

  // Beat 3 — offensive strike.
  ACQUIRE_HOLD_MIN_S: 2.5,
  DEPLOY_AUTOFIRE_S: 7.0,
  DEPLOY_FIRE_S: 0.6,
  STRIKE_TRAVEL_S: 2.5,
  STRIKE_IMPACT_HOLD_S: 1.6,
  RESOLVE_S: 4.5,
  ENDCARD_REPLAY_DELAY_S: 4.0,
} as const;

export const GAZE = {
  LOCK_HALF_ANGLE_RAD: (7 * Math.PI) / 180,
  LOCK_DEBOUNCE_S: 0.55,
  ACQUIRE_HALF_ANGLE_RAD: (5 * Math.PI) / 180,
  ACQUIRE_DEBOUNCE_S: 0.7,
} as const;
