"use client";
import { toggleMotion, useMotion } from "@/lib/motion";

export function MotionToggle() {
  const playing = useMotion();
  return (
    <button type="button" className="motion" onClick={toggleMotion}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 1l9 5-9 5z"} fill="currentColor" /></svg>
      {playing ? "Pause motion" : "Play motion"}
    </button>
  );
}
