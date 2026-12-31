'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Feather } from 'lucide-react';
import BeddingArt from './BeddingArt';
import type { ClubProduct } from '@/lib/catalog';

/**
 * The pillow toy. Tap softness on the PDP and the product drops in as a
 * playable object over the page: drag, throw (velocity + inertia), edge
 * bounce, squish on landing, feather burst on a hard flick, then it
 * self-rights and settles back to its hero spot.
 * Physics encodes the spec: softer product = deeper squish, weaker bounce.
 * Hand-rolled rAF. Drag is the delight path, never the only path:
 * Throw/Reset buttons + keyboard + reduced-motion gentle state included.
 */

interface FeatherP {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
}

export default function PillowToy({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product: ClubProduct;
}) {
  const pillowRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [feathers, setFeathers] = useState<FeatherP[]>([]);
  const throwCount = useRef(0);

  const s = useRef({
    x: 0, y: -300, vx: 0, vy: 0, rot: 0, rotVel: 0,
    squish: 0, squishVel: 0, dragging: false, homing: false, holding: false,
    stillMs: 0, raf: 0, lastPX: 0, lastPY: 0, lastT: 0, offX: 0, offY: 0,
  });

  const size = () => Math.min(360, window.innerWidth * 0.78);
  const home = () => ({ x: window.innerWidth / 2, y: window.innerHeight * 0.4 });

  const burst = useCallback((x: number, y: number, power: number) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const n = Math.min(26, 10 + Math.floor(power / 90));
    const batch: FeatherP[] = Array.from({ length: n }, (_, i) => ({
      id: Date.now() + i + Math.random(),
      x, y,
      dx: (Math.random() - 0.5) * 420,
      dy: -(80 + Math.random() * 260),
      rot: (Math.random() - 0.5) * 540,
      size: 14 + Math.random() * 18,
    }));
    setFeathers((f) => [...f.slice(-30), ...batch]);
    setTimeout(() => {
      setFeathers((f) => f.filter((p) => !batch.includes(p)));
    }, 1400);
  }, []);

  const throwPillow = useCallback(() => {
    const st = s.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    st.homing = false;
    st.holding = false;
    st.stillMs = 0;
    if (reduced) {
      st.squishVel += 2.2; // gentle squish pulse, no flight
      return;
    }
    throwCount.current += 1;
    const dir = throwCount.current % 2 === 0 ? -1 : 1;
    st.vx = dir * (520 + Math.random() * 260);
    st.vy = -(980 + Math.random() * 240);
    st.rotVel = dir * 160;
  }, []);

  const reset = useCallback(() => {
    const st = s.current;
    st.holding = false;
    st.homing = true;
    st.vx = 0;
    st.vy = 0;
    st.rotVel = 0;
  }, []);

  useEffect(() => {
    if (!open) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = s.current;
    const h = home();
    st.x = h.x;
    st.y = reduced ? h.y : -size() * 0.7;
    st.vx = 0;
    st.vy = reduced ? 0 : 260;
    st.rot = reduced ? 0 : -14;
    st.rotVel = 0;
    st.squish = 0;
    st.squishVel = 0;
    st.homing = false;
    st.holding = false;
    st.stillMs = 0;
    closeRef.current?.focus();

    const restitution = 0.22 + (10 - product.softness) * 0.055; // soft 9.2→0.26, firm 5.4→0.47
    const squishGain = 0.16 + product.softness * 0.035; // soft squishes deeper
    let last = performance.now();

    const tick = (now: number) => {
      const frameDt = Math.min(100, now - last) / 1000;
      last = now;
      const sz = size();
      const floor = window.innerHeight - sz * 0.34 - 96;
      const left = sz * 0.36;
      const right = window.innerWidth - sz * 0.36;
      const ceil = sz * 0.3;
      // Substep so physics runs in real time even on low-fps devices.
      const steps = Math.max(1, Math.ceil(frameDt / 0.0167));
      for (let step = 0; step < steps; step++) {
        const dt = frameDt / steps;

      if (st.holding && !st.dragging) {
        // Settled at hero spot: gentle float until next throw/drag.
        const target = home();
        st.x = target.x;
        st.y = target.y + (reduced ? 0 : Math.sin(now / 620) * 7);
        st.rot = reduced ? 0 : Math.sin(now / 840) * 2.2;
      } else if (st.homing && !st.dragging) {
        const target = home();
        st.x += (target.x - st.x) * Math.min(1, dt * 5);
        st.y += (target.y - st.y) * Math.min(1, dt * 5);
        st.rot += (0 - st.rot) * Math.min(1, dt * 6);
        if (Math.abs(target.x - st.x) < 3 && Math.abs(target.y - st.y) < 3) {
          st.homing = false;
          st.holding = true;
        }
      } else if (!st.dragging && !reduced) {
        st.vy += 2300 * dt; // gravity
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.rot += st.rotVel * dt;
        st.rotVel *= Math.exp(-dt * 0.7);

        if (st.y > floor) {
          st.y = floor;
          if (Math.abs(st.vy) > 140) {
            st.squishVel += Math.min(6, Math.abs(st.vy) / 260) * squishGain * 4;
            if (Math.abs(st.vy) > 900) burst(st.x, st.y + sz * 0.2, Math.abs(st.vy));
          }
          st.vy = -st.vy * restitution;
          st.vx *= 0.84;
          if (Math.abs(st.vy) < 90) st.vy = 0;
        }
        if (st.y < ceil) {
          st.y = ceil;
          st.vy = Math.abs(st.vy) * restitution;
        }
        if (st.x < left) {
          st.x = left;
          if (Math.abs(st.vx) > 700) burst(st.x, st.y, Math.abs(st.vx));
          st.vx = Math.abs(st.vx) * restitution;
          st.rotVel = Math.abs(st.rotVel) * 0.6;
        }
        if (st.x > right) {
          st.x = right;
          if (Math.abs(st.vx) > 700) burst(st.x, st.y, Math.abs(st.vx));
          st.vx = -Math.abs(st.vx) * restitution;
          st.rotVel = -Math.abs(st.rotVel) * 0.6;
        }

        if (st.y >= floor - 2) {
          st.vx *= Math.exp(-dt * 2.4); // floor friction
          st.rotVel *= Math.exp(-dt * 2.0);
        }
        const speed = Math.hypot(st.vx, st.vy);
        if (speed < 170 && st.y >= floor - 2) {
          st.stillMs += dt * 1000;
          st.rot += (Math.round(st.rot / 360) * 360 - st.rot) * Math.min(1, dt * 4);
          if (st.stillMs > 750) st.homing = true; // self-righting settle home
        } else {
          st.stillMs = 0;
        }
      }

      // Squish spring (soft-body feel).
      const k = 130 - product.softness * 6;
      st.squishVel += (-k * st.squish - 9 * st.squishVel) * dt;
      st.squish += st.squishVel * dt;
      }
      const sq = Math.max(-0.28, Math.min(0.42, st.squish));

      if (pillowRef.current) {
        pillowRef.current.style.width = `${sz}px`;
        pillowRef.current.style.transform =
          `translate(${st.x - sz / 2}px, ${st.y - sz * 0.375}px) rotate(${st.rot}deg) ` +
          `scale(${1 + sq * 0.75}, ${1 - sq})`;
      }
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(st.raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, product.softness, burst]);

  if (!open) return null;
  const st = s.current;

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={`Play with the ${product.name}`}>
      <button aria-label="Close pillow toy" onClick={onClose} className="absolute inset-0 bg-ink-950/70 backdrop-blur-[2px]" />

      <div className="pointer-events-none absolute left-1/2 top-[max(1.25rem,env(safe-area-inset-top))] -translate-x-1/2 text-center">
        <p className="font-display text-2xl font-extrabold text-cream">{product.name}</p>
        <p className="font-bold text-butter">
          Softness {product.softness.toFixed(1)} — {product.softness >= 8 ? 'squishes deep, settles slow' : product.softness >= 6.5 ? 'balanced bounce' : 'firm, bounces back fast'}
        </p>
      </div>

      {feathers.map((f) => (
        <span
          key={f.id}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 text-butter-soft"
          ref={(el) => {
            if (!el) return;
            el.animate(
              [
                { transform: `translate(${f.x}px, ${f.y}px) rotate(0deg)`, opacity: 1 },
                {
                  transform: `translate(${f.x + f.dx}px, ${f.y + f.dy + 340}px) rotate(${f.rot}deg)`,
                  opacity: 0,
                },
              ],
              { duration: 1250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
            );
          }}
        >
          <Feather size={f.size} fill="currentColor" strokeWidth={1} />
        </span>
      ))}

      <div
        ref={pillowRef}
        role="button"
        tabIndex={0}
        aria-label={`${product.name}. Drag to throw it, or press Enter to throw, R to reset.`}
        className="absolute left-0 top-0 cursor-grab touch-none select-none will-change-transform active:cursor-grabbing"
        onPointerDown={(e) => {
          st.dragging = true;
          st.homing = false;
          st.holding = false;
          st.stillMs = 0;
          st.offX = e.clientX - st.x;
          st.offY = e.clientY - st.y;
          st.lastPX = e.clientX;
          st.lastPY = e.clientY;
          st.lastT = performance.now();
          st.vx = 0;
          st.vy = 0;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!st.dragging) return;
          const now = performance.now();
          const dt = Math.max(1, now - st.lastT) / 1000;
          st.vx = (e.clientX - st.lastPX) / dt;
          st.vy = (e.clientY - st.lastPY) / dt;
          st.x = e.clientX - st.offX;
          st.y = e.clientY - st.offY;
          st.rot += st.vx * dt * 0.03;
          st.lastPX = e.clientX;
          st.lastPY = e.clientY;
          st.lastT = now;
        }}
        onPointerUp={() => {
          st.dragging = false;
          const cap = 2400;
          st.vx = Math.max(-cap, Math.min(cap, st.vx));
          st.vy = Math.max(-cap, Math.min(cap, st.vy));
          st.rotVel = st.vx * 0.22;
          if (Math.hypot(st.vx, st.vy) > 1500) burst(st.x, st.y, Math.hypot(st.vx, st.vy));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            throwPillow();
          }
          if (e.key.toLowerCase() === 'r') reset();
        }}
      >
        <BeddingArt product={product} className="w-full drop-shadow-[0_30px_36px_rgba(0,0,0,0.5)]" />
      </div>

      <div className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 px-4">
        <p className="whitespace-nowrap font-bold text-cream-dim">Drag it. Throw it. It settles itself.</p>
        <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
          <button onClick={throwPillow} className="min-h-[48px] whitespace-nowrap rounded-full bg-butter px-5 font-display text-base font-bold text-ink-900 sm:px-6 sm:text-lg transition-transform duration-150 ease-club active:scale-[0.97]">
            Throw it for me
          </button>
          <button onClick={reset} className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-4 font-display text-base font-bold text-cream sm:px-5 sm:text-lg transition-transform duration-150 ease-club active:scale-[0.97]">
            <RotateCcw size={19} aria-hidden /> Reset
          </button>
          <button
            ref={closeRef}
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-4 font-display text-base font-bold text-cream sm:px-5 sm:text-lg transition-transform duration-150 ease-club active:scale-[0.97]"
          >
            <X size={19} aria-hidden /> Close
          </button>
        </div>
      </div>
    </div>
  );
}
