'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Sunburst } from './BeddingArt';

/**
 * Deemachiz Club coin — the hidden gem.
 * Tap points -> coin flies in from the top over a sunburst, flick/spin with
 * friction decay, self-righting settle. Hand-rolled rAF; no library.
 * Points shown are SAMPLE concept points until loyalty is real.
 */
export default function CoinOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const coinRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const state = useRef({ angle: 0, vel: 0, y: -520, vy: 0, dragging: false, lastX: 0, lastT: 0, raf: 0 });

  useEffect(() => {
    if (!open) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = state.current;
    s.angle = 0;
    s.vel = 0;
    s.y = reduced ? 0 : -520;
    s.vy = 0;
    closeRef.current?.focus();

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      // Entry: spring drop from top.
      if (!reduced && Math.abs(s.y) > 0.5) {
        s.vy += (0 - s.y) * 0.012 * dt;
        s.vy *= Math.pow(0.86, dt / 16.7);
        s.y += s.vy * (dt / 16.7);
      } else {
        s.y = 0;
      }
      // Spin: friction decay, then self-righting settle to face you.
      if (!s.dragging) {
        if (Math.abs(s.vel) > 0.015) {
          s.angle += s.vel * dt;
          s.vel *= Math.exp(-dt * 0.0016);
        } else {
          s.vel = 0;
          const target = Math.round(s.angle / 360) * 360;
          s.angle += (target - s.angle) * Math.min(1, dt * 0.008);
        }
      }
      if (coinRef.current) {
        coinRef.current.style.transform = `translateY(${s.y}px) rotateY(${s.angle}deg)`;
      }
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') s.vel += 0.9;
      if (e.key === 'ArrowLeft') s.vel -= 0.9;
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(s.raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  const s = state.current;

  const flick = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    s.vel += reduced ? 0.25 : 2.6;
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Deemachiz Club coin">
      <button aria-label="Close coin" onClick={onClose} className="absolute inset-0 bg-ink-950/80 backdrop-blur-[2px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(110vw,680px)] -translate-x-1/2 -translate-y-1/2">
        <Sunburst className="h-full w-full animate-spin-slow" opacity={0.22} />
      </div>
      <div className="relative flex flex-col items-center px-6 text-center">
        <p className="font-display text-lg font-bold text-cream-dim">Deemachiz Club points</p>
        <p className="font-display text-6xl font-extrabold tabular-nums text-cream sm:text-7xl">2,480</p>
        <p className="mt-1 text-sm font-bold text-cream-faint">Sample points — loyalty launches with the club</p>

        <div className="my-8 [perspective:900px]">
          <div
            ref={coinRef}
            role="button"
            tabIndex={0}
            aria-label="Club coin. Drag or flick to spin, arrow keys work too."
            className="relative h-56 w-56 cursor-grab touch-none select-none [transform-style:preserve-3d] active:cursor-grabbing sm:h-64 sm:w-64"
            onPointerDown={(e) => {
              s.dragging = true;
              s.lastX = e.clientX;
              s.lastT = performance.now();
              s.vel = 0;
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!s.dragging) return;
              const now = performance.now();
              const dx = e.clientX - s.lastX;
              s.angle += dx * 1.4;
              s.vel = (dx * 1.4) / Math.max(1, now - s.lastT);
              s.lastX = e.clientX;
              s.lastT = now;
            }}
            onPointerUp={() => {
              s.dragging = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                flick();
              }
            }}
          >
            <div className="absolute inset-0 [backface-visibility:hidden]">
              <CoinFace />
            </div>
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <CoinFace back />
            </div>
          </div>
        </div>

        <p className="max-w-xs font-bold text-cream-dim">Flick it as hard as you want. It slows down and turns itself back to face you.</p>
        <div className="mt-5 flex gap-3">
          <button onClick={flick} className="min-h-[48px] rounded-full bg-butter px-6 font-display text-lg font-bold text-ink-900 transition-transform duration-150 ease-club active:scale-[0.97]">
            Flick the coin
          </button>
          <button
            ref={closeRef}
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line bg-surface px-5 font-display text-lg font-bold text-cream transition-transform duration-150 ease-club active:scale-[0.97]"
          >
            <X size={20} aria-hidden /> Close
          </button>
        </div>
      </div>
    </div>
  );
}

function CoinFace({ back = false }: { back?: boolean }) {
  const id = back ? 'coinBack' : 'coinFront';
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="38%" stopColor="#ffce3d" />
          <stop offset="72%" stopColor="#e8a90c" />
          <stop offset="100%" stopColor="#9c6d05" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="114" fill={`url(#${id})`} />
      <circle cx="120" cy="120" r="114" fill="none" stroke="#7a5503" strokeWidth="3" />
      <circle cx="120" cy="120" r="100" fill="none" stroke="#9c6d05" strokeWidth="2" strokeDasharray="4 7" />
      <circle cx="120" cy="120" r="84" fill="none" stroke="#fff3c4" strokeWidth="2" opacity="0.7" />
      {back ? (
        <>
          <text x="120" y="112" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="44" fill="#5c4002">2,480</text>
          <text x="120" y="146" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="17" letterSpacing="3" fill="#7a5503">CLUB POINTS</text>
        </>
      ) : (
        <>
          <path d="M138 62a42 42 0 1 0 26 72 50 50 0 0 1-26-72z" fill="#5c4002" />
          <text x="120" y="176" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="30" letterSpacing="2" fill="#5c4002">DEEMACHIZ</text>
          <circle cx="158" cy="86" r="6" fill="#5c4002" />
          <circle cx="172" cy="112" r="4" fill="#5c4002" />
        </>
      )}
      <ellipse cx="84" cy="66" rx="52" ry="24" fill="#fff" opacity="0.35" transform="rotate(-24 84 66)" />
    </svg>
  );
}
