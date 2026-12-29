"use client";

import { useEffect, useRef } from "react";
import { startStage } from "@/lib/stage";

/** The moving blocks. They sit over the page and never take a tap or a key press. */
export function BlockStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return startStage(canvas.current);
  }, []);
  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}
