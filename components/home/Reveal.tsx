import type { ReactNode } from "react";

// Content simply appears. Sections no longer fade or slide in as you scroll; the only motion on the home
// page is the hero. The props stay so every caller keeps working.
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string; delay?: number; from?: "up" | "left" | "right" | "tilt" }) {
  return <div className={className}>{children}</div>;
}
