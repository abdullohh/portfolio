"use client";
import { useEffect, useState } from "react";

/** Press G to show the 12-column grid the whole site is set on. */
export function GridGuides() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (!typing && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "g") setOn((v) => !v);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  if (!on) return null;
  return (
    <div aria-hidden className="shell pointer-events-none fixed inset-0 z-[95]">
      <div className="grid-12 h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-full border-x border-signal/40 bg-signal/[0.06]" />
        ))}
      </div>
    </div>
  );
}
