import { useEffect, useRef } from "react";

/**
 * TVNoise
 * Props:
 *   opacity  — number 0–1, default 0.18
 *   fps      — number, default 30 (use 60 for smoother, lower for perf)
 *   style    — extra inline styles for the canvas
 *   className
 *
 * Usage:
 *   <TVNoise opacity={0.15} fps={30} />
 *
 * Position it however you want — absolute, fixed, relative.
 * Example as fullscreen background:
 *   <TVNoise style={{ position:'fixed', inset:0, width:'100%', height:'100%', zIndex:0 }} />
 */

export default function TVNoise({
  opacity = 0.09,
  fps = 30,
  style = {},
  className = "",
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const lastRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const interval = 1000 / fps;

    const draw = (now) => {
      animRef.current = requestAnimationFrame(draw);
      if (now - lastRef.current < interval) return;
      lastRef.current = now;

      const { width, height } = canvas;
      if (!width || !height) return;

      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(animRef.current);
    };
  }, [fps]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        display: "block",
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
