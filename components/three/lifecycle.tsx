"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

// Reports the first frame on screen with every island built, and the loss of the WebGL context.
export function Lifecycle({
  isComplete,
  onReady,
  onFail,
}: {
  isComplete: boolean;
  onReady: () => void;
  onFail: () => void;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const framesRef = useRef(0);

  // A paused scene draws only when asked: ask for the frames that report it ready.
  useEffect(() => {
    if (isComplete) invalidate();
  }, [isComplete, invalidate]);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
    };
  }, [canvas, onFail]);

  useFrame(() => {
    if (!isComplete) return;
    framesRef.current += 1;
    // When the second frame starts, the first one is on screen.
    if (framesRef.current === 1) invalidate();
    if (framesRef.current === 2) onReady();
  });

  return null;
}
