"use client";
import { useEffect, useRef } from "react";
import { startPortrait } from "./engine";

export default function Portrait() {
  const root = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const canvas = el.querySelector("canvas")!;
    function reset() {
      stop?.();
      stop = undefined;
      el.disabled = true;
      canvas.style.visibility = "hidden";
      el.style.cursor = "";
    }
    function lost(event: Event) {
      event.preventDefault();
      reset();
    }
    function initialize() {
      reset();
      if (motion.matches) return;
      try {
        stop = startPortrait(el);
        if (stop) {
          canvas.style.visibility = "";
          el.disabled = false;
        }
      } catch (error) {
        console.warn("无法初始化互动头像，保留静态图。", error);
      }
    }
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", initialize);
    initialize();
    motion.addEventListener("change", initialize);
    return () => {
      motion.removeEventListener("change", initialize);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", initialize);
      reset();
    };
  }, []);
  return (
    <button
      className="portrait"
      ref={root}
      aria-label="互动头像，可拖动或轻触不同部位，按回车切换发色"
    >
      <img
        src="/design/fallback.png"
        alt=""
        draggable={false}
        fetchPriority="high"
      />
      <canvas aria-hidden="true" />
      <span className="props" aria-hidden="true">
        <svg id="faceFly" viewBox="0 0 32 32">
          <path
            className="wing"
            d="M15 15C12 9.500 4.500 8.500 2 13c2.500 4.500 10 4.500 13 2z"
          />
          <path
            className="wing r"
            d="M17 15c3-5.500 10.500-6.500 13-2-2.500 4.500-10 4.500-13 2z"
          />
          <ellipse cx="16" cy="19.500" rx="4" ry="6.500" />
          <circle cx="16" cy="11.500" r="3.300" />
        </svg>
        <svg id="faceHand" viewBox="0 0 32 32">
          <path
            className="open"
            d="M10.500 16.500V8.200a1.800 1.800 0 0 1 3.600 0V14v-8a1.800 1.800 0 0 1 3.600 0V14 7a1.800 1.800 0 0 1 3.600 0v8-5a1.800 1.800 0 0 1 3.600 0v10.500c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-3.500-5.600c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.600 1z"
          />
          <path
            className="grab"
            d="M10.500 17v-3.300a1.800 1.800 0 0 1 3.600 0V14v-1.800a1.800 1.800 0 0 1 3.600 0V14v-1.300a1.800 1.800 0 0 1 3.600 0V14v-.3a1.800 1.800 0 0 1 3.600 0v6.800c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-2.300-3.700c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.700 1z"
          />
        </svg>
      </span>
    </button>
  );
}
