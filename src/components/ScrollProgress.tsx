import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";

/**
 * Ultra-thin scroll progress bar pinned to the top edge of the viewport.
 */
function ScrollProgress() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 origin-left z-[60] pointer-events-none"
    />
  );
}

export default ScrollProgress;
