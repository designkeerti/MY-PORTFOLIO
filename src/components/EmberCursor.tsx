import { useEffect, useRef } from 'react';

/**
 * After the sky burns, the pointer is a coal.
 * It leaves a short wake of embers, and the wake takes the colour of the
 * project under it. Over a link or a reel the coal opens into a ring.
 * The native cursor stays, so the page still reads as clickable.
 * Fine pointers only, and never when the reader has asked for less motion.
 */
export function EmberCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!fine || reduce || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    type Spark = { x: number; y: number; vx: number; vy: number; life: number; r: number; c: string };
    const sparks: Spark[] = [];
    let x = -100, y = -100, px = -100, py = -100, raf = 0;
    let accent = '255, 154, 74';
    let hot = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const burned = () => document.documentElement.classList.contains('burned');

    const rgb = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      if (Number.isNaN(n)) return '255, 154, 74';
      return `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`;
    };

    const sample = () => {
      const hit = document.elementFromPoint(x, y);
      const stage = hit?.closest('.work-stage');
      const hex = stage?.getAttribute('data-accent');
      accent = hex ? rgb(hex) : '255, 154, 74';
      hot = !!hit?.closest('a, button, .work-stage__frame, .play-bench__card');
    };

    const onMove = (e: PointerEvent) => {
      px = x; py = y;
      x = e.clientX; y = e.clientY;
      if (!burned()) return;
      sample();
      const dx = x - px, dy = y - py;
      const dist = Math.hypot(dx, dy);
      const n = Math.min(5, Math.floor(dist / 8));
      for (let i = 0; i < n; i++) {
        sparks.push({
          x: x - dx * (i / Math.max(1, n)),
          y: y - dy * (i / Math.max(1, n)),
          vx: (Math.random() - 0.5) * 0.7 - dx * 0.015,
          vy: -0.35 - Math.random() * 0.9,
          life: 1,
          r: 1.1 + Math.random() * 2.1,
          c: accent,
        });
      }
      if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
      kick();
    };

    const tick = () => {
      raf = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!burned()) { sparks.length = 0; return; }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy -= 0.012;
        s.life -= 0.026;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        const a = s.life;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.c}, ${0.12 + a * 0.72})`;
        ctx.arc(s.x, s.y, s.r * (0.45 + a), 0, Math.PI * 2);
        ctx.fill();
      }
      const coal = hot ? 7.5 : 2.4;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${accent}, ${hot ? 0.18 : 0.95})`;
      ctx.arc(x, y, coal, 0, Math.PI * 2);
      ctx.fill();
      if (hot) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${accent}, 0.9)`;
        ctx.lineWidth = 1.25;
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (sparks.length || hot) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onBurn = () => { if (burned()) kick(); };
    const mo = new MutationObserver(onBurn);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className="ember-cursor" aria-hidden />;
}
