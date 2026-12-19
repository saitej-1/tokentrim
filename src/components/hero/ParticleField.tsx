"use client";

import { useEffect, useRef } from "react";

type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; speed: number; green: boolean };

const MAX = 90;
const REPEL = 120;

// Decorative "tokens" drifting through the hero. Each one slowly fades in and out, like a token
// being spent and trimmed. Pointer pushes them away. Stops when off screen, tab hidden or when
// the visitor prefers reduced motion (then it draws one still frame).
export default function ParticleField({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let parts: P[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    const mouse = { x: -9999, y: -9999 };

    const spawn = (randomY: boolean): P => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      vx: (Math.random() - 0.5) * 0.15,
      vy: 0.1 + Math.random() * 0.35,
      r: 1 + Math.random() * 2.2,
      life: Math.random(),
      speed: 0.002 + Math.random() * 0.004,
      green: Math.random() < 0.18,
    });

    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(MAX, Math.floor((w * h) / 14000));
      parts = Array.from({ length: count }, () => spawn(true));
      draw();
    };

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      for (const p of parts) {
        // A smooth 0 to 1 to 0 pulse over the particle's life.
        const a = Math.sin(p.life * Math.PI);
        ctx!.globalAlpha = a * (p.green ? 0.9 : 0.4);
        ctx!.fillStyle = p.green ? "#3fd6a0" : "#f4efe4";
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r * (0.6 + a * 0.6), 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function step() {
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REPEL * REPEL && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = ((REPEL - d) / REPEL) * 0.6;
          p.vx += (dx / d) * f * 0.1;
          p.vy += (dy / d) * f * 0.1;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.1 * 0.015;
        p.x += p.vx;
        p.y += p.vy;
        p.life += p.speed;
        if (p.life >= 1 || p.y > h + 10 || p.x < -10 || p.x > w + 10) parts[i] = spawn(false);
      }
      draw();
    }

    const loop = () => {
      if (!running) return;
      step();
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      const should = !reduced && visible && !document.hidden;
      if (should && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", update);
    resize();
    update();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", update);
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
