import { useEffect, useRef } from 'react';

/** Ordered dither. Small cells, a short blue ramp, clouds that open around the headline. */
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
];

const RAMP: [number, number, number][] = [
  [246, 246, 244],
  [214, 236, 250],
  [156, 210, 242],
  [86, 176, 230],
  [32, 138, 206],
  [14, 98, 168],
];

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < 5; i++) {
    v += a * noise(x * f, y * f);
    f *= 2.03;
    a *= 0.5;
  }
  return v;
}

function paint(ctx: CanvasRenderingContext2D, off: HTMLCanvasElement, w: number, h: number, t: number, cell: number) {
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  if (off.width !== cols || off.height !== rows) {
    off.width = cols;
    off.height = rows;
  }
  const octx = off.getContext('2d');
  if (!octx) return;
  const img = octx.createImageData(cols, rows);
  const data = img.data;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const nx = x / cols;
      const ny = y / rows;
      const drift = t * 0.015;
      const cloud = fbm(nx * 3.4 + drift, ny * 4.2 - drift * 0.4);
      const ridge = fbm(nx * 7.1 - drift * 0.6, ny * 6.4 + 8);
      const sky = Math.max(0, 1 - ny * 1.15) * 0.55 + Math.max(0, ny - 0.62) * 1.35;
      const mass = cloud * 0.72 + ridge * 0.28;
      const dx = (nx - 0.5) / 0.38;
      const dy = (ny - 0.46) / 0.30;
      const hole = Math.max(0, 1 - (dx * dx + dy * dy));
      let density = mass * 0.85 + sky * 0.55 - hole * 1.15;
      density = Math.max(0, Math.min(1, density));
      const dither = (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
      const level = Math.max(0, Math.min(RAMP.length - 1, Math.floor(density * (RAMP.length - 1) + dither - 0.15)));
      const [r, g, b] = RAMP[level];
      const i = (y * cols + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(off, 0, 0, cols * cell, rows * cell);
}

export function PixelSky({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = 0;
    let t = 0;
    const off = document.createElement('canvas');

    const draw = (now = 0) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) return;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = w < 700 ? 4 : 5;
      paint(ctx, off, w, h, t, cell);
      if (!reduce && now - last > 48) {
        t += 0.035;
        last = now;
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}

/** A dithered sphere for the close of the page. Drawn here, not borrowed. */
export function PixelGlobe({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) return;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#f6f6f4';
      ctx.fillRect(0, 0, w, h);
      const cell = w < 700 ? 4 : 5;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const cx = cols * 0.5;
      const cy = rows * 0.72;
      const rad = Math.min(cols, rows * 1.15) * 0.62;
      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d');
      if (!octx) return;
      const img = octx.createImageData(cols, rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const dx = (x - cx) / rad;
          const dy = (y - cy) / rad;
          const r2 = dx * dx + dy * dy;
          const i = (y * cols + x) * 4;
          if (r2 > 1) {
            img.data[i] = 246; img.data[i + 1] = 246; img.data[i + 2] = 244; img.data[i + 3] = 255;
            continue;
          }
          const z = Math.sqrt(1 - r2);
          const land = fbm(dx * 2.4 + t * 0.01, dy * 2.4 + z);
          const light = Math.max(0, dx * -0.35 + dy * -0.2 + z * 0.85);
          let density = land * 0.7 + (1 - light) * 0.45;
          const dither = (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
          const level = Math.max(0, Math.min(RAMP.length - 1, Math.floor(density * (RAMP.length - 1) + dither)));
          const [r, g, b] = RAMP[Math.max(1, level)];
          img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, cols * cell, rows * cell);
      if (!reduce) {
        t += 0.04;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    const onResize = () => { if (reduce) draw(); };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
