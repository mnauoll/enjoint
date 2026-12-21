import { useEffect, useRef } from "react";
import { createAuthFluid } from "./createAuthFluid";

export function AuthWaveCanvas({ isDark }) {
  const canvasRef = useRef(null);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return undefined;

    let fluid;
    try {
      fluid = createAuthFluid(canvas, () => isDarkRef.current);
    } catch (error) {
      console.error("Auth fluid background failed:", error);
      return undefined;
    }

    return () => {
      fluid.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="auth-wave-canvas pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
}
