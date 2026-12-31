import type { ClubProduct } from '@/lib/catalog';

/** Authored SVG bedding illustrations — no stock photos, no people.
 *  One cast of objects, recoloured per product colourway. */

export function Sunburst({ className = '', opacity = 0.16 }: { className?: string; opacity?: number }) {
  const rays = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <g fill="#ffce3d" opacity={opacity}>
        {rays.map((deg) => (
          <polygon
            key={deg}
            points="200,200 188,8 212,8"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
      </g>
    </svg>
  );
}

export function Stars({ className = '' }: { className?: string }) {
  const pts: Array<[number, number, number]> = [
    [40, 50, 3], [330, 36, 2.5], [368, 120, 3.5], [24, 150, 2.5],
    [90, 24, 2], [300, 250, 2.5], [52, 262, 3], [356, 228, 2],
  ];
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden="true">
      {pts.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff4e3" className="animate-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      <path d="M344 52a20 20 0 1 0 14 34 24 24 0 0 1-14-34z" fill="#ffce3d" />
    </svg>
  );
}

function Pillow({ hue }: { hue: ClubProduct['hue'] }) {
  return (
    <g>
      <ellipse cx="200" cy="252" rx="128" ry="16" fill="#000" opacity="0.35" />
      <path
        d="M74 108c-14-16-6-34 12-32 34-14 78-20 114-20s80 6 114 20c18-2 26 16 12 32 10 30 10 62 0 92 14 16 6 34-12 32-34 14-78 20-114 20s-80-6-114-20c-18 2-26-16-12-32-10-30-10-62 0-92z"
        fill={hue.main}
      />
      <path
        d="M74 200c-10-30-10-62 0-92-14-16-6-34 12-32 20-8 44-13 70-17-30 44-44 96-40 156-10 3-20 6-30 10-18 2-26-9-12-25z"
        fill={hue.shade} opacity="0.55"
      />
      <path
        d="M96 104c30-12 66-18 104-18s74 6 104 18c8 26 8 74 0 100-30 12-66 18-104 18s-74-6-104-18c-8-26-8-74 0-100z"
        fill="none" stroke={hue.trim} strokeWidth="3" strokeDasharray="7 8" strokeLinecap="round" opacity="0.85"
      />
      <ellipse cx="238" cy="118" rx="72" ry="26" fill="#fff" opacity="0.35" transform="rotate(-8 238 118)" />
      <path d="M206 132a26 26 0 1 0 18 44 31 31 0 0 1-18-44z" fill={hue.trim} />
      <circle cx="248" cy="138" r="5" fill={hue.trim} />
      <circle cx="262" cy="162" r="3.5" fill={hue.trim} />
    </g>
  );
}

function Duvet({ hue }: { hue: ClubProduct['hue'] }) {
  return (
    <g>
      <ellipse cx="200" cy="256" rx="140" ry="15" fill="#000" opacity="0.35" />
      <path d="M64 196c40-16 76 10 116-2s72-14 112 0 44 6 44 22-14 30-40 34H104c-28 0-52-14-52-32 0-10 4-18 12-22z" fill={hue.shade} />
      <path d="M70 152c38-16 72 10 110-2s68-14 106 0 42 6 42 22-14 28-38 32H110c-26 0-48-14-48-30 0-10 2-18 8-22z" fill={hue.main} />
      <path d="M84 108c34-14 64 8 98-2s60-12 94 0 36 6 36 20-12 24-34 28H120c-24 0-44-12-44-28 0-8 2-14 8-18z" fill={hue.main} />
      <path d="M84 108c34-14 64 8 98-2 12-3 24-5 36-6-26 18-40 36-44 58H120c-24 0-44-12-44-28 0-8 2-14 8-18z" fill="#fff" opacity="0.22" />
      {[128, 186, 244].map((x) => (
        <path key={x} d={`M${x} 104v44M${x - 8} 150v48M${x - 16} 196v46`} stroke={hue.shade} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      ))}
      <path d="M196 62a22 22 0 1 0 15 38 26 26 0 0 1-15-38z" fill={hue.trim} />
    </g>
  );
}

function Sheet({ hue }: { hue: ClubProduct['hue'] }) {
  return (
    <g>
      <ellipse cx="200" cy="256" rx="132" ry="15" fill="#000" opacity="0.35" />
      <path d="M78 84h244v128c0 22-18 38-42 38H120c-24 0-42-16-42-38z" fill={hue.main} />
      <path d="M78 84h244v34H78z" fill={hue.shade} />
      <path d="M78 118c34 22 66-14 102 4s64 14 92-2 50-8 50 10v82c0 22-18 38-42 38H120c-24 0-42-16-42-38z" fill={hue.main} opacity="0.92" />
      <path d="M96 150c30 16 58-10 90 4M96 196c34 18 66-10 104 4" fill="none" stroke={hue.shade} strokeWidth="5" strokeLinecap="round" opacity="0.65" />
      <rect x="78" y="226" width="244" height="12" fill={hue.trim} opacity="0.9" />
      <path d="M300 56a18 18 0 1 0 12 31 21 21 0 0 1-12-31z" fill={hue.trim} />
    </g>
  );
}

function Topper({ hue }: { hue: ClubProduct['hue'] }) {
  return (
    <g>
      <ellipse cx="200" cy="258" rx="146" ry="15" fill="#000" opacity="0.35" />
      <path d="M56 150c0-20 22-34 52-34h184c30 0 52 14 52 34v44c0 24-24 40-56 40H112c-32 0-56-16-56-40z" fill={hue.main} />
      <path d="M56 186h288v8c0 24-24 40-56 40H112c-32 0-56-16-56-40z" fill={hue.shade} opacity="0.8" />
      <ellipse cx="200" cy="140" rx="128" ry="22" fill="#fff" opacity="0.28" />
      {[116, 172, 228, 284].map((x) => (
        <g key={x}>
          <circle cx={x} cy="156" r="7" fill={hue.shade} />
          <circle cx={x} cy="156" r="3" fill={hue.trim} />
        </g>
      ))}
      <path d="M188 66a20 20 0 1 0 14 34 24 24 0 0 1-14-34z" fill={hue.trim} />
    </g>
  );
}

export default function BeddingArt({
  product,
  className = '',
}: {
  product: Pick<ClubProduct, 'kind' | 'hue' | 'name'>;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label={`${product.name} illustration`}>
      {product.kind === 'pillow' && <Pillow hue={product.hue} />}
      {product.kind === 'duvet' && <Duvet hue={product.hue} />}
      {product.kind === 'sheet' && <Sheet hue={product.hue} />}
      {product.kind === 'topper' && <Topper hue={product.hue} />}
    </svg>
  );
}
