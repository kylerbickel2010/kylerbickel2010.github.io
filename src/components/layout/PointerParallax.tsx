"use client";

import { useEffect } from "react";
import { canTilt } from "@/components/ui/Tilt";
import { isTouchScreen, onDeviceTilt } from "@/lib/motion/deviceTilt";
import { prefersReducedMotion } from "@/lib/motion/gsap";

/**
 * Page-wide cursor parallax: every element with `data-depth="N"` drifts up to
 * N px with the pointer (negative N drifts the other way), so headings,
 * eyebrows and decorative pieces sit at different depths. This only writes two
 * CSS variables on <html> (--mx, --my, −1…1), eased toward the cursor and
 * stopped once settled; the rules in globals.css move the layers. Touching
 * only <html> means a pointer move during page load can never collide with
 * React hydrating a section. Never with reduced motion.
 * On touch screens the layers follow the tilt of the device instead, from the
 * first touch on (nothing listens during page load).
 * The first move or tilt also sets `data-pointer` on <html>, for effects that
 * should only exist once someone is actually steering them (the hero
 * headline's lean).
 * Depth values need a matching `[data-depth="N"]` rule in globals.css.
 */
export function PointerParallax() {
  useEffect(() => {
    const mouse = canTilt();
    const touch = !mouse && isTouchScreen() && !prefersReducedMotion();
    if (!mouse && !touch) return;
    const root = document.documentElement;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      root.style.setProperty("--mx", x.toFixed(4));
      root.style.setProperty("--my", y.toFixed(4));
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const steer = (nextX: number, nextY: number) => {
      // Ignore sensor jitter: every update restyles the page (the variables live on <html>).
      if (touch && Math.abs(nextX - targetX) + Math.abs(nextY - targetY) < 0.04) return;
      if (!("pointer" in root.dataset)) root.dataset.pointer = "";
      targetX = nextX;
      targetY = nextY;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => steer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    let stopTilt = () => {};
    const firstTouch = () => {
      window.removeEventListener("touchstart", firstTouch);
      stopTilt = onDeviceTilt(steer);
    };
    if (mouse) window.addEventListener("pointermove", move, { passive: true });
    else window.addEventListener("touchstart", firstTouch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("touchstart", firstTouch);
      stopTilt();
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
      delete root.dataset.pointer;
    };
  }, []);

  return null;
}
