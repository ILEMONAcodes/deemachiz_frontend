// Fly-to-bag with funnel deformation — the Hollin signature motion
// (ANATOMY.md §6). Hand-rolled WAAPI, no dependencies.
//
// Choreography (~0.88s): the product clone lifts off its card (original
// fades out, leaving the empty colour ground), stretches vertically and
// tapers to a needle point (non-uniform scale + clip-path funnel,
// transform-origin at the tip) while translating so the tip lands in the
// bag button's centre, then collapses into the bag. onLand fires as the
// tip arrives (badge increment moment). ~0.25s later the original fades
// back into its card as a ghost reaching full opacity.
//
// Reduced motion / missing elements: onLand fires immediately, no flight.

const DURATION = 880;
const LAND_AT = 0.82; // fraction of duration when the tip reaches the bag

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * @param sourceImg  the product <img> in the card (marked data-fly-img)
 * @param ground     card ground colour, used for the clone if the image
 *                   has not loaded yet (e.g. concept imagery pending)
 * @param onLand     called when the funnel tip reaches the bag centre
 */
export function flyToBag(
  sourceImg: HTMLImageElement | null,
  ground: string,
  onLand: () => void,
): void {
  // Two bag buttons exist (desktop top bar + mobile bottom nav); only one
  // is visible at a time. The hidden one (display:none) reports a 0 rect,
  // so pick the first candidate that is actually rendered.
  const bag = Array.from(
    document.querySelectorAll<HTMLElement>('[data-bag-button]'),
  ).find((candidate) => {
    const candidateRect = candidate.getBoundingClientRect();
    if (candidateRect.width === 0 || candidateRect.height === 0) return false;
    const style = window.getComputedStyle(candidate);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
  if (!sourceImg || !bag || prefersReducedMotion()) {
    onLand();
    return;
  }

  const rect = sourceImg.getBoundingClientRect();
  const bagRect = bag.getBoundingClientRect();
  if (rect.width === 0 || bagRect.width === 0) {
    onLand();
    return;
  }

  // Clone: the cutout itself when loaded; a ground-coloured shape while
  // imagery is still landing, so the funnel reads either way.
  const loaded = sourceImg.complete && sourceImg.naturalWidth > 0;
  const clone: HTMLElement = loaded
    ? (sourceImg.cloneNode(false) as HTMLImageElement)
    : document.createElement('div');
  if (!loaded) {
    clone.style.background = ground;
    clone.style.borderRadius = '24px';
  }
  clone.removeAttribute('data-fly-img');
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: '0',
    objectFit: 'contain',
    pointerEvents: 'none',
    zIndex: '90',
    transformOrigin: '50% 100%', // the tip
    filter: 'drop-shadow(0 18px 22px rgba(17, 20, 24, 0.28))',
    willChange: 'transform, clip-path, opacity',
  } as CSSStyleDeclaration);
  document.body.appendChild(clone);

  // Original leaves the card empty; ghost-fades back after landing.
  sourceImg.style.transition = 'none';
  sourceImg.style.opacity = '0';

  // Tip starts at bottom-centre of the product; aim it at the bag centre.
  const dx = bagRect.left + bagRect.width / 2 - (rect.left + rect.width / 2);
  const dy = bagRect.top + bagRect.height / 2 - rect.bottom;

  const full = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
  const funnel = 'polygon(0% 0%, 100% 0%, 57% 100%, 43% 100%)';
  const needle = 'polygon(0% 0%, 100% 0%, 51% 100%, 49% 100%)';

  const animation = clone.animate(
    [
      {
        transform: 'translate(0px, 0px) scale(1, 1)',
        clipPath: full,
        opacity: 1,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
      {
        // Lift off the card.
        transform: 'translate(0px, -14px) scale(1.04, 1.04)',
        clipPath: full,
        opacity: 1,
        offset: 0.18,
        easing: 'cubic-bezier(0.55, 0, 0.85, 0.36)', // accelerate in
      },
      {
        // Stretch + taper mid-flight.
        transform: `translate(${dx * 0.55}px, ${dy * 0.42 - 10}px) scale(0.34, 1.9)`,
        clipPath: funnel,
        opacity: 1,
        offset: 0.55,
        easing: 'cubic-bezier(0.7, 0, 0.9, 0.45)',
      },
      {
        // Needle tip in the bag centre, body elongated above it.
        transform: `translate(${dx}px, ${dy}px) scale(0.07, 2.3)`,
        clipPath: needle,
        opacity: 1,
        offset: LAND_AT,
        easing: 'cubic-bezier(0.55, 0, 0.85, 0.36)',
      },
      {
        // Sucked in: collapse down into the tip.
        transform: `translate(${dx}px, ${dy}px) scale(0.02, 0.22)`,
        clipPath: needle,
        opacity: 0,
        offset: 1,
      },
    ],
    { duration: DURATION, fill: 'forwards' },
  );

  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    onLand();
  };
  const landTimer = setTimeout(land, DURATION * LAND_AT);

  const cleanup = () => {
    clearTimeout(landTimer);
    land(); // never lose the add if the animation is interrupted
    clone.remove();
    // Ghost fade-back into the card.
    sourceImg.style.transition = 'opacity 0.6s ease';
    sourceImg.style.opacity = '1';
    setTimeout(() => {
      sourceImg.style.transition = '';
      sourceImg.style.opacity = '';
    }, 650);
  };
  animation.finished.then(cleanup).catch(cleanup);
}
