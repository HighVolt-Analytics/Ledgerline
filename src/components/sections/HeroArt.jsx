const W = 2244;
const H = 1080;

/** Hairlines over each gradient. `v` and `h` are line positions, `c` is [cx, cy, r, opacity]. */
const LINES = {
  'invoice-to-pay': {
    v: [980, 1240, 1780, 1812],
    h: [250, 930],
    c: [[1510, 590, 340, 0.8], [1250, 590, 340, 0.22]],
    // A band of fine lines between two of the verticals.
    band: [996, 1240, 16],
  },
  'invoice-to-cash': {
    v: [1300, 1640],
    h: [300, 760, 784],
    c: [[1470, 400, 360, 0.5], [1470, 700, 360, 0.5]],
  },
  'team-expenses': {
    v: [1180, 1540, 1900],
    h: [540],
    c: [[1540, 540, 180, 0.7], [1540, 540, 360, 0.5], [1540, 540, 540, 0.28]],
  },
  'bank-to-books': {
    v: [1120, 1330, 1750, 1960],
    h: [330, 750],
    c: [[1330, 540, 210, 0.5], [1540, 540, 210, 0.7], [1750, 540, 210, 0.5], [1540, 540, 420, 0.28]],
  },
};

/** Gradient artwork behind the hero video link; the colours live in fuse-home.css. */
export default function HeroArt({ slug }) {
  const { v, h, c, band } = LINES[slug];
  const fine = [];
  if (band) for (let x = band[0]; x < band[1]; x += band[2]) fine.push(x);

  return (
    <span className={`fh-hero-art is-${slug}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff">
        {fine.map((x) => (
          <line key={`f${x}`} x1={x} x2={x} y1="0" y2={H} opacity="0.16" />
        ))}
        {v.map((x) => (
          <line key={`v${x}`} x1={x} x2={x} y1="0" y2={H} opacity="0.42" />
        ))}
        {h.map((y) => (
          <line key={`h${y}`} x1="0" x2={W} y1={y} y2={y} opacity="0.42" />
        ))}
        {c.map(([cx, cy, r, opacity]) => (
          <circle key={`${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} opacity={opacity} />
        ))}
      </svg>
    </span>
  );
}
