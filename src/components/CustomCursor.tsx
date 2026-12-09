import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useDesktopPointer } from "../hooks/useDesktopPointer";

type CursorVariant = "default" | "interactive" | "project";

/**
 * Minimal, desktop-only custom cursor follower (dot + delayed outer ring).
 * Preserves the native cursor and never interferes with clicks or text selection.
 */
function CustomCursor() {
  const enabled = useDesktopPointer();
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const dotX = useSpring(mouseX, { stiffness: 900, damping: 45, mass: 0.2 });
  const dotY = useSpring(mouseY, { stiffness: 900, damping: 45, mass: 0.2 });

  const ringX = useSpring(mouseX, { stiffness: 240, damping: 24, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 240, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));
    };

    const handleMouseLeave = () => {
      setVisible(false);
      setVariant("default");
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("a, button, [role='button'], input, textarea, select")) {
        setVariant("interactive");
        return;
      }

      if (target.closest("[data-cursor='project']")) {
        setVariant("project");
        return;
      }

      setVariant("default");
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseover", handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseover", handleMouseOver);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const isProject = variant === "project";
  const isInteractive = variant === "interactive";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Outer delayed ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: isProject ? 54 : isInteractive ? 42 : 30,
          height: isProject ? 54 : isInteractive ? 42 : 30,
          backgroundColor: isProject
            ? "rgba(15, 23, 42, 0.72)"
            : isInteractive
            ? "rgba(59, 130, 246, 0.1)"
            : "rgba(59, 130, 246, 0)",
          borderColor: isProject
            ? "rgba(96, 165, 250, 0.75)"
            : isInteractive
            ? "rgba(96, 165, 250, 0.8)"
            : "rgba(96, 165, 250, 0.45)",
        }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border flex items-center justify-center backdrop-blur-[1px]"
      >
        {isProject && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-semibold select-none">
            View
          </span>
        )}
      </motion.div>

      {/* Inner precise dot */}
      <motion.div
        style={{ x: dotX, y: dotY }}
        animate={{
          scale: isProject ? 0 : isInteractive ? 0.65 : 1,
          opacity: isProject ? 0 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.75)]"
      />
    </div>
  );
}

export default CustomCursor;
