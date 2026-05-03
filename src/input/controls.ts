import { tryEngage } from "../narrative/beats";
import { useDemo } from "../state/demoStore";

export function setupGlobalKeyHandlers() {
  const handler = (e: KeyboardEvent) => {
    if (e.code === "Space") {
      e.preventDefault();
      tryEngage();
    }
    if (e.code === "KeyR") {
      const phase = useDemo.getState().phase;
      if (phase === "endcard") {
        // soft reload to fully reset audio
        window.location.reload();
      }
    }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}
