"use client";

import { useEffect, useRef } from "react";

const LINES = 26;
const SEGMENTS = 120;
const FRAME_MS = 33;

// Vertical layout as fractions of the hero height. The whole ribbon stays in the
// middle band, and on wide screens the lines are fully faded before 52% of the
// width, so nothing runs under the text column.
function shapeFor(width: number) {
  return width < 700
    ? { middle: 0.78, trough: 0.03, crest: 0.07, swing: 0.045, twistFrom: 0.1, fadeFrom: 0.15, glowY: 0.72 }
    : { middle: 0.52, trough: 0.06, crest: 0.13, swing: 0.07, twistFrom: 0.5, fadeFrom: 0.52, glowY: 0.42 };
}

// A bundle of thin lines that share one wave shape. Each line is offset a little
// in phase and amplitude, so the bundle twists into a ribbon. Decorative only.
export default function SignalRibbon() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let r = 205;
    let g = 245;
    let b = 34;
    let glowAlpha = 0.11;
    // Colours come from the hero tokens, so the ribbon follows the theme.
    function readTokens() {
      const style = getComputedStyle(canvas!);
      ctx!.fillStyle = "#000";
      ctx!.fillStyle = style.getPropertyValue("--hero-ribbon").trim() || "#cdf522";
      const hex = ctx!.fillStyle;
      if (/^#[0-9a-f]{6}$/i.test(hex)) [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      glowAlpha = parseFloat(style.getPropertyValue("--hero-ribbon-glow")) || 0.11;
    }
    readTokens();

    let width = 0;
    let height = 0;
    let stroke: CanvasGradient | null = null;
    let glow: CanvasGradient | null = null;
    let time = 0;
    let frame = 0;
    let last = 0;
    let onscreen = false;

    function draw() {
      if (!width || !height || !stroke || !glow) return;
      const shape = shapeFor(width);
      const swing = height * shape.swing;
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = glow;
      ctx!.fillRect(0, 0, width, height);

      ctx!.strokeStyle = stroke;
      ctx!.lineWidth = 1;
      ctx!.lineJoin = "round";
      for (let line = 0; line < LINES; line++) {
        const k = line / (LINES - 1);
        const centreWeight = 1 - Math.abs(k - 0.5) * 2;
        ctx!.globalAlpha = 0.22 + centreWeight * 0.78;
        ctx!.beginPath();
        for (let seg = 0; seg <= SEGMENTS; seg++) {
          const u = seg / SEGMENTS;
          const ease = Math.min(1, Math.max(0, (u - shape.twistFrom) / 0.3));
          const envelope = ease * ease * (3 - 2 * ease);
          const phase = u * Math.PI * 2 * 1.05 - time + k * 2.1;
          // One main crest at 75% of the width, a shallow trough before it, then back to mid height.
          const base =
            shape.middle +
            shape.trough * Math.exp(-(((u - 0.55) / 0.12) ** 2)) -
            shape.crest * Math.exp(-(((u - 0.75) / 0.09) ** 2));
          const y =
            height * base +
            envelope * swing * Math.sin(phase) * (0.55 + k * 0.45) +
            envelope * swing * 0.28 * Math.sin(u * Math.PI * 2 * 2.4 - time * 1.6 + k * 3.4);
          ctx![seg === 0 ? "moveTo" : "lineTo"](u * width, y);
        }
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Lines fade out toward the left so the ribbon blends into the background.
      stroke = ctx!.createLinearGradient(0, 0, width, 0);
      const shape = shapeFor(width);
      stroke.addColorStop(shape.fadeFrom, `rgba(${r}, ${g}, ${b}, 0)`);
      stroke.addColorStop(Math.max(0.64, shape.fadeFrom + 0.2), `rgba(${r}, ${g}, ${b}, 0.7)`);
      stroke.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.95)`);
      glow = ctx!.createRadialGradient(width * 0.76, height * shape.glowY, 0, width * 0.76, height * shape.glowY, width * 0.22);
      glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${glowAlpha})`);
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      draw();
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      time += (now - last) * 0.0008;
      last = now;
      draw();
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (onscreen && !document.hidden && !motion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      readTokens();
      resize();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero__ribbon" aria-hidden />;
}
