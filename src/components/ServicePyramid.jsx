import { OFFERINGS } from '../data/pyramidData';

// Project the corners of a square section from a slightly off-centre viewpoint.
function corners(size, y) {
  return [
    [-49 * size, y - 4 * size],
    [12 * size, y + 17 * size],
    [49 * size, y + 4 * size],
    [-12 * size, y - 17 * size],
  ];
}

function StoneTier({ level, selected }) {
  const y = 12 + (level - 1) * 74;
  const [l, f, r, b] = corners(level - 1, y);
  const [L, F, R] = corners(level, y + 59);
  const left = `M${l}L${f} ${F} ${L}Z`;
  const right = `M${f}L${r} ${R} ${F}Z`;
  const outline = `M${l}L${b} ${r} ${R} ${F} ${L}Z`;
  return (
    <g transform="translate(212 0)">
      <g className={selected ? 'service-tier is-active' : 'service-tier'}>
        <path d={outline} fill="currentColor" />
        {level > 1 && <path d={`M${l}L${b} ${r} ${f}Z`} fill="url(#stone-top)" />}
        <path d={left} fill="url(#stone-light)" />
        <path d={right} fill="url(#stone-shade)" />
        <path d={outline} fill="url(#stone-grain)" />
        <path d={`M${L}L${F} ${R}`} stroke="#100f09" strokeOpacity=".4" strokeWidth="2" fill="none" />
        <path d={`M${L}L${l} ${f} ${r} M${f}L${F}`} stroke="#fff4d7" strokeOpacity=".62" strokeWidth="1.35" fill="none" />
      </g>
    </g>
  );
}

export function ServicePyramid({ active }) {
  const level = OFFERINGS.length - active;
  const x = 212 + level * 49 - 15;
  const y = 12 + (level - 1) * 74 + 42 + level * 4;
  return (
    <svg className="service-pyramid" viewBox="-16 0 546 406" aria-hidden="true">
      <defs>
        <linearGradient id="stone-light" x1="0" y1=".2" x2="1" y2=".8">
          <stop stopColor="#fffbd6" stopOpacity=".44" />
          <stop offset=".34" stopColor="#fff8dd" stopOpacity=".15" />
          <stop offset=".82" stopColor="#fff" stopOpacity=".03" />
          <stop offset="1" stopColor="#fff" stopOpacity=".19" />
        </linearGradient>
        <linearGradient id="stone-shade" x1="0" y1=".6" x2="1" y2=".3">
          <stop stopColor="#0b0c0b" stopOpacity=".62" />
          <stop offset=".86" stopColor="#0c0e0a" stopOpacity=".23" />
          <stop offset="1" stopColor="#ffe2ae" stopOpacity=".09" />
        </linearGradient>
        <radialGradient id="stone-top" cx=".55" cy=".32" r=".68">
          <stop offset=".48" stopColor="#090e09" stopOpacity=".9" />
          <stop offset=".81" stopColor="#171e13" stopOpacity=".34" />
          <stop offset="1" stopColor="#fff0cf" stopOpacity=".69" />
        </radialGradient>
        <filter id="marbling" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".018 .042" numOctaves="5" seed="17" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .84  2 0 0 0 -.5" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 .08 .03 .01 .04 .02 .01 .03 .14 .03 .015 .01 .02 .06 .23 .05 .02 .04 .015 .005 0" />
          </feComponentTransfer>
        </filter>
        <pattern id="stone-grain" width="600" height="500" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <rect width="600" height="500" filter="url(#marbling)" />
        </pattern>
        <filter id="stone-shadow" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <path d="M16 277L256 366L448 320L223 225Z" fill="#342819" opacity=".32" filter="url(#stone-shadow)" />
      {OFFERINGS.map(({ num }, i) => (
        <StoneTier key={num} level={OFFERINGS.length - i} selected={i === active} />
      ))}
      <g className="service-leader" style={{ transform: `translateY(${y}px)` }}>
        <path d={`M${x} 0H455`} stroke="currentColor" />
        <circle cx={x} r="5" fill="currentColor" stroke="var(--sand)" strokeWidth="2" />
        <text x="466" y="7" fill="currentColor" fontSize="22" fontWeight="600">{OFFERINGS[active].num}</text>
      </g>
    </svg>
  );
}
