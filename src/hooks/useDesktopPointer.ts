import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Returns true only on devices with a fine pointer and hover support (desktop/mouse)
 * and when the user does not prefer reduced motion.
 */
export function useDesktopPointer(): boolean {
  const shouldReduceMotion = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsFinePointer(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return isFinePointer && !shouldReduceMotion;
}
