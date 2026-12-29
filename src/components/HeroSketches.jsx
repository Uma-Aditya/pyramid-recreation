import './HeroSketches.css';

export function HeroSketches() {
  return (
    <div className="hero-sketches" aria-hidden="true">
      <svg className="sketch-summit" viewBox="0 0 214 82">
        <path className="summit-trail" pathLength="1" d="M6 76C14 40 61 33 52 49C44 64 16 24 66 24" />
        <path className="summit-tip" d="M57 16Q62 22 68 24L57 31" />
        {/* Hand-lettered “Sit at the top” */}
        <g transform="translate(76 13) rotate(-4 63 10) skewX(-9)">
          <path className="summit-swish" d="M96 23Q111 19 129 22" />
          <path d="M12 3C11-2-2 2 3 7C6 10 15 11 11 16C8 20-1 19 0 15
            M16 8Q14 20 18 17M16 3l.4-.5M23 2Q19 24 26 16M19 8l8-1
            M43 10C41 4 32 13 35 17Q38 20 43 10Q42 20 46 16
            M50 3Q46 23 54 15M46 9l9-1
            M65 2Q61 24 69 16M61 8l9-1
            M74 0L72 18Q79 3 80 10T83 17
            M86 14C99 10 89 3 86 12Q84 22 95 15
            M105 3Q102 23 109 15M101 9l9-1
            M115 8C109 10 110 21 116 17C121 14 120 6 115 8
            M123 8L122 24M123 14C127 3 134 9 129 15Q126 19 123 17" />
        </g>
      </svg>
      <svg className="sketch-cap" viewBox="0 0 120 94">
        <path d="M9 37Q33 24 62 13L111 36 58 56Z" />
        <path d="M29 46l2 21q22 15 55-1l2-20M32 62q25 14 53-1M57 34l41 6-2 25m0-1-4 13 9-1-4-12" />
        <path className="sketch-gold" d="M18 21l-6-7m16 3-2-10M9 29l-6-2M54 34q5-5 9 0-4 5-9 0Z" />
      </svg>
      <svg className="sketch-book" viewBox="0 0 124 94">
        <path d="M60 28Q40 10 14 15L11 66Q37 62 60 79Q80 61 110 66L108 14Q79 11 60 28L60 79" />
        <path d="M13 23l-7 1-3 50q27-5 54 10l7 1q21-14 53-11l-2-51-6-1M69 38q12-9 28-10M70 48q14-8 26-8M24 29q14 0 26 9m-27 2q14 0 26 8m-27 3q8 0 16 4" />
        <path className="sketch-gold" d="M78 18v22l6-7 6 4V15M49 12l-4-7m15 6V2m11 10 5-7" />
      </svg>
      <svg className="sketch-flight" viewBox="0 0 198 146">
        <path strokeDasharray="5 7" d="M5 136C93 140 80 71 54 85S80 150 130 60" />
        <path d="M92 39Q141 20 186 8l-32 78-20-29-15 10 3-20Z M122 47l64-39-52 49M120 66l9-12" />
      </svg>
      <svg className="sketch-pyramid" viewBox="0 0 102 86">
        <path d="M5 63Q24 36 47 8L96 61 58 78 5 63ZM47 8Q54 47 58 78" />
        <path d="M33 25l17 6 12-5M19 44l35 10 25-10" />
        <path className="sketch-gold" d="M67 65l18-8m-21 3 16-7M69 14l6-7m1 16 10-4" />
      </svg>
      <svg className="sketch-smile" viewBox="0 0 74 74">
        <path d="M37 6C-4 6-6 68 36 68c39 0 45-58 4-62Z" />
        <path d="M26 26l-1 7m22-7v7M20 42q14 24 34 0m-37 2 5-4m29 0 5 4" />
      </svg>
      <svg className="sketch-code" viewBox="0 0 102 68">
        <path d="M31 16 9 35l22 16M70 15l23 18-22 18M59 6 43 60" />
      </svg>
      <svg className="sketch-star" viewBox="0 0 52 56">
        <path d="M21 12Q20 31 3 33q17 1 18 20 3-18 18-20-16-3-18-21ZM41 3v15M34 11h15" />
      </svg>
    </div>
  );
}
