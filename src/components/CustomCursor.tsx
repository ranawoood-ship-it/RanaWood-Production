"use client";

import { useEffect, useState } from "react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;
    setEnabled(true);

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, select, textarea, [role='button']")
      );
      setHoveringInteractive(interactive);

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          setPos({ x: targetX, y: targetY });
          rafId = 0;
        });
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 transition-[width,height,border-color] duration-150"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
        width: hoveringInteractive ? 40 : 24,
        height: hoveringInteractive ? 40 : 24,
        borderRadius: "9999px",
        border: hoveringInteractive
          ? "1.5px solid rgba(232, 214, 163, 0.9)"
          : "1px solid rgba(201, 164, 76, 0.55)",
        background: hoveringInteractive
          ? "rgba(201, 164, 76, 0.1)"
          : "transparent",
      }}
    />
  );
}
