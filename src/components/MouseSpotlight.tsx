import { useEffect, useRef } from "react";
import { useDesktopPointer } from "../hooks/useDesktopPointer";

/**
 * Very subtle desktop-only radial spotlight that tracks the pointer via rAF
 * without triggering React re-renders.
 */
function MouseSpotlight() {
  const enabled = useDesktopPointer();
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!enabled || !el) return;

    let rafId = 0;
    let targetX = -999;
    let targetY = -999;

    const updatePosition = () => {
      rafId = 0;
      el.style.setProperty("--spotlight-x", `${targetX}px`);
      el.style.setProperty("--spotlight-y", `${targetY}px`);
      el.style.opacity = "1";
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(updatePosition);
      }
    };

    const handleMouseLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={spotlightRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        background:
          "radial-gradient(560px circle at var(--spotlight-x, -999px) var(--spotlight-y, -999px), rgba(59, 130, 246, 0.055), rgba(6, 182, 212, 0.02) 42%, transparent 70%)",
      }}
      className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
    />
  );
}

export default MouseSpotlight;
