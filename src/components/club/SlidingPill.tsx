'use client';

import { useLayoutEffect, useRef, useState } from 'react';

/** Sliding pill selector — the highlight glides, never snaps (Elo mechanic). */
export default function SlidingPill({
  options,
  value,
  onChange,
  label,
  size = 'md',
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  size?: 'md' | 'lg';
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const i = options.indexOf(value);
      const btn = btnRefs.current[i];
      if (btn) setBox({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    // Fonts can shift widths after first paint.
    const t = setTimeout(measure, 350);
    return () => {
      window.removeEventListener('resize', measure);
      clearTimeout(t);
    };
  }, [value, options]);

  return (
    <div
      ref={wrapRef}
      role="radiogroup"
      aria-label={label}
      className="relative inline-flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {box && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 rounded-full bg-butter transition-all duration-300 ease-club"
          style={{ transform: `translateX(${box.x - 6}px)`, width: box.w }}
        />
      )}
      {options.map((opt, i) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt)}
            className={`relative z-10 min-h-[44px] rounded-full font-display font-bold transition-colors duration-200 active:scale-[0.97] ${
              size === 'lg' ? 'whitespace-nowrap px-5 text-base sm:px-6 sm:text-lg' : 'whitespace-nowrap px-4 text-base sm:px-5'
            } ${active ? 'text-ink-900' : 'text-cream-dim hover:text-cream'}`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
