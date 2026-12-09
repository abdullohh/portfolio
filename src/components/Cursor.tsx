"use client";
import { useEffect, useState } from "react";
import { useMedia } from "@/lib/use-client";
import { motion, useMotionValue, useSpring } from "motion/react";

/**
 * A small REC dot that follows the pointer. Over elements with data-cursor="label"
 * it grows into a round label. Only for mouse/trackpad and when motion is allowed.
 */
export function Cursor() {
  const enabled = useMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const [label, setLabel] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [onSignal, setOnSignal] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target instanceof Element ? e.target : null;
      setLabel(target?.closest("[data-cursor]")?.getAttribute("data-cursor") ?? null);
      setHover(!!target?.closest("a, button, input, textarea, label"));
      // the dot is signal orange; over an orange surface it turns ink so it never disappears
      let el = target;
      while (el && getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)") el = el.parentElement;
      setOnSignal(!!el && getComputedStyle(el).backgroundColor === "rgb(255, 74, 28)");
    };
    addEventListener("pointermove", move);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = label ? 96 : hover ? 36 : 10;
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none fixed left-0 top-0 z-[100] flex items-center justify-center rounded-full transition-colors duration-300 ${onSignal ? "bg-ink text-paper" : "bg-signal text-ink"}`}
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
      animate={{ width: size, height: size, opacity: hover && !label ? 0.5 : 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {label && <span className="mono text-[0.6875rem]">{label}</span>}
    </motion.div>
  );
}
