"use client";

import { useEffect, useRef } from "react";

// Decorative cubes: each is a unit of spend. Now and then one is "trimmed" (shrinks and turns green)
// and later grows back, like a bill being cut. Real 3D rotation projected to 2D, one flat colour per
// face, no WebGL, so it stays cheap. Pointer pushes cubes away. Stops off screen, in a hidden tab,
// and under reduced motion (one still frame).

type Cube = {
  x: number; y: number; vx: number; vy: number;
  size: number; ax: number; ay: number; wx: number; wy: number;
  scale: number; target: number; timer: number;
};

const MAX = 46;
const REPEL = 130;
// Face normals and the four corner indices of each face of a cube with vertices at +-1.
const V: [number, number, number][] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const FACES: { idx: number[]; n: [number, number, number] }[] = [
  { idx: [4, 5, 6, 7], n: [0, 0, 1] }, { idx: [1, 0, 3, 2], n: [0, 0, -1] },
  { idx: [5, 1, 2, 6], n: [1, 0, 0] }, { idx: [0, 4, 7, 3], n: [-1, 0, 0] },
  { idx: [7, 6, 2, 3], n: [0, 1, 0] }, { idx: [0, 1, 5, 4], n: [0, -1, 0] },
];
const LIGHT = [-0.4, -0.6, 0.7];

export default function CubeField({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, running = false, visible = true;
    let cubes: Cube[] = [];
    const mouse = { x: -9999, y: -9999 };

    const make = (): Cube => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      size: 6 + Math.random() * 11,
      ax: Math.random() * 6.28, ay: Math.random() * 6.28,
      wx: (Math.random() - 0.5) * 0.012, wy: (Math.random() - 0.5) * 0.012,
      scale: 1, target: 1, timer: 100 + Math.random() * 500,
    });

    const resize = () => {
      const r = host.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cubes = Array.from({ length: Math.min(MAX, Math.floor((w * h) / 16000)) }, make);
      draw();
    };

    function drawCube(c: Cube) {
      const sa = Math.sin(c.ax), ca = Math.cos(c.ax), sb = Math.sin(c.ay), cb = Math.cos(c.ay);
      const rot = ([x, y, z]: number[]): [number, number, number] => {
        const y1 = y * ca - z * sa, z1 = y * sa + z * ca; // around x
        return [x * cb + z1 * sb, y1, -x * sb + z1 * cb]; // around y
      };
      const s = c.size * c.scale;
      const trimmed = c.scale < 0.95;
      const base = trimmed ? [63, 214, 160] : [244, 239, 228];
      const pts = V.map((v) => rot(v));
      for (const f of FACES) {
        const n = rot(f.n);
        if (n[2] <= 0) continue; // faces turned away are hidden
        const lum = 0.45 + 0.55 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        ctx!.fillStyle = `rgb(${base[0] * lum | 0},${base[1] * lum | 0},${base[2] * lum | 0})`;
        ctx!.beginPath();
        f.idx.forEach((i, k) => {
          const px = c.x + pts[i][0] * s, py = c.y + pts[i][1] * s;
          if (k === 0) ctx!.moveTo(px, py); else ctx!.lineTo(px, py);
        });
        ctx!.closePath();
        ctx!.fill();
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      ctx!.globalAlpha = 0.38;
      for (const c of cubes) drawCube(c);
      ctx!.globalAlpha = 1;
    }

    function step() {
      for (const c of cubes) {
        const dx = c.x - mouse.x, dy = c.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < REPEL * REPEL && d2 > 0.01) {
          const d = Math.sqrt(d2), f = ((REPEL - d) / REPEL) * 0.08;
          c.vx += (dx / d) * f; c.vy += (dy / d) * f;
        }
        c.vx *= 0.99; c.vy *= 0.99;
        c.x += c.vx + 0.04; c.y += c.vy;
        c.ax += c.wx; c.ay += c.wy;
        if (c.x > w + 30) c.x = -30;
        if (c.x < -30) c.x = w + 30;
        if (c.y > h + 30) c.y = -30;
        if (c.y < -30) c.y = h + 30;
        if (--c.timer <= 0) { c.target = c.target === 1 ? 0.55 : 1; c.timer = 240 + Math.random() * 480; }
        c.scale += (c.target - c.scale) * 0.03;
      }
      draw();
    }

    const loop = () => { if (running) { step(); raf = requestAnimationFrame(loop); } };
    const update = () => {
      const should = !reduced && visible && !document.hidden;
      if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = mouse.y = -9999; };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    io.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", update);
    resize();
    update();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", update);
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
