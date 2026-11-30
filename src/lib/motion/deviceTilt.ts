/**
 * How the visitor is tilting their phone or tablet, as x / y in −1…1
 * (right / toward you are positive), measured from the way they normally hold
 * it: the resting position adapts slowly, so leaning back on the sofa doesn't
 * leave the effect stuck at one edge. `range` is the tilt in degrees that
 * reaches ±1. Turning the screen to landscape is accounted for.
 *
 * Browsers that send orientation events without asking (Chrome on Android, for
 * one) drive it; iOS Safari only sends them after a permission prompt, which
 * this never shows, so there it simply stays still. Returns an unsubscribe.
 */
export function onDeviceTilt(callback: (x: number, y: number) => void, range = 18): () => void {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return () => {};
  let rest: { x: number; y: number } | null = null;
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));

  const handle = (event: DeviceOrientationEvent) => {
    if (event.beta === null || event.gamma === null) return;
    const angle = window.screen.orientation?.angle ?? 0;
    let x = event.gamma;
    let y = event.beta;
    if (angle === 90) {
      x = event.beta;
      y = -event.gamma;
    } else if (angle === 270 || angle === -90) {
      x = -event.beta;
      y = event.gamma;
    }
    if (!rest) rest = { x, y };
    rest.x += (x - rest.x) * 0.01;
    rest.y += (y - rest.y) * 0.01;
    callback(clamp((x - rest.x) / range), clamp((y - rest.y) / range));
  };

  window.addEventListener("deviceorientation", handle);
  return () => window.removeEventListener("deviceorientation", handle);
}

/** A touch screen (phone or tablet) rather than a mouse or trackpad. */
export const isTouchScreen = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
