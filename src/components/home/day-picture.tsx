import type { DayId } from "./days";

// The thing being paid for, drawn. Flat shapes in the site's own colours.

const GREEN = "#12151d";
const LEAF = "#3a4258";
const ORANGE = "#e4b343";
const DEEP = "#a5822f";
const LILAC = "#f6e7c1";
const VIOLET = "#2bb3a4";
const MINT = "#d3f4ef";
const PEACH = "#fbefd2";
const WHITE = "#ffffff";

const grains = Array.from({ length: 46 }, (_, i) => ({
  x: 70 + ((i * 37) % 62),
  y: 56 + ((i * 23) % 50),
  turn: (i * 53) % 180,
  fill: ["#ffb057", "#f98b3a", "#c9461b"][i % 3],
}));

function Plate() {
  return (
    <>
      <circle cx="100" cy="80" r="62" fill={WHITE} />
      <circle cx="100" cy="80" r="48" fill="#f3efe6" />
      <path d="M62 84c0-26 17-40 38-40s38 14 38 40c0 18-17 32-38 32S62 102 62 84Z" fill="#e8632c" />
      {grains.map((g, i) => (
        <ellipse
          key={i}
          cx={g.x}
          cy={g.y}
          rx="4.4"
          ry="1.7"
          transform={`rotate(${g.turn} ${g.x} ${g.y})`}
          fill={g.fill}
        />
      ))}
      <path
        d="M96 60c14-10 36-4 38 12 1 10-8 16-18 15-8 0-10 6-18 8-3 4-8 5-10 1s1-7 5-8c2-10-4-20 3-28Z"
        fill="#8a3b12"
      />
      <path d="M104 62c10-5 22-2 24 7" stroke="#c4692f" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="74" cy="104" r="9" fill="#e33f2f" />
      <circle cx="74" cy="104" r="5" fill="#3ed6c4" />
      <path d="M118 104c8-6 16-6 20-2-4 8-14 10-20 2Z" fill="#3f8f3a" />
    </>
  );
}

function Roundel({ cx, cy, r, a, b, c }: { cx: number; cy: number; r: number; a: string; b: string; c: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={a} />
      <circle cx={cx} cy={cy} r={r * 0.68} fill={b} />
      <circle cx={cx} cy={cy} r={r * 0.32} fill={c} />
    </>
  );
}

function Cloth() {
  return (
    <>
      <rect x="34" y="98" width="132" height="30" rx="9" fill={GREEN} />
      {[54, 85, 116, 147].map((x) => (
        <Roundel key={x} cx={x} cy={113} r={10} a={LILAC} b={GREEN} c={ORANGE} />
      ))}
      <rect x="38" y="66" width="124" height="30" rx="9" fill={VIOLET} />
      {[50, 65, 80, 95, 110, 125, 140, 150].map((x, i) => (
        <path key={x} d={`M${x} ${i % 2 ? 90 : 72}l6 6-6 6-6-6Z`} fill={i % 2 ? WHITE : "#ffb48f"} />
      ))}
      <path d="M31 24h122a14 14 0 0 1 14 14v26H45a14 14 0 0 1-14-14Z" fill={ORANGE} />
      {[55, 91, 127].map((x) => (
        <Roundel key={x} cx={x} cy={44} r={15} a={WHITE} b={GREEN} c={ORANGE} />
      ))}
      {[73, 109, 145].map((x) => (
        <circle key={x} cx={x} cy={44} r="3.4" fill={WHITE} />
      ))}
      <path d="M45 64a14 14 0 0 1-14-14V38" stroke={DEEP} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function SchoolBag() {
  return (
    <>
      <path d="M82 34v-8a18 18 0 0 1 36 0v8" stroke={GREEN} strokeWidth="7" fill="none" />
      <path d="M56 74c-12 2-16 12-16 26v16M144 74c12 2 16 12 16 26v16" stroke={GREEN} strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M56 62a30 30 0 0 1 30-30h28a30 30 0 0 1 30 30v62a10 10 0 0 1-10 10H66a10 10 0 0 1-10-10Z" fill={LEAF} />
      <path d="M56 62a30 30 0 0 1 30-30h28a30 30 0 0 1 30 30v14H56Z" fill={GREEN} />
      <rect x="68" y="88" width="64" height="38" rx="9" fill={ORANGE} />
      <path d="M68 99h64" stroke={DEEP} strokeWidth="3" />
      <rect x="95" y="94" width="10" height="13" rx="3" fill={WHITE} />
      <rect x="78" y="66" width="8" height="18" rx="3" fill={LILAC} />
      <rect x="114" y="66" width="8" height="18" rx="3" fill={LILAC} />
    </>
  );
}

function RoomKey() {
  return (
    <>
      <circle cx="62" cy="50" r="19" fill="none" stroke={GREEN} strokeWidth="10" />
      <path d="M76 63l44 44M104 91l10-10M114 101l11-11" stroke={GREEN} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M66 32c14-14 40-14 52 2" stroke={LEAF} strokeWidth="4" fill="none" strokeLinecap="round" />
      <g transform="rotate(14 142 62)">
        <path d="M118 34h48a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8h-48a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8Z" fill={ORANGE} />
        <circle cx="121" cy="45" r="4.5" fill={LILAC} />
        <text x="143" y="76" textAnchor="middle" fontSize="33" fontWeight="800" fill={WHITE} className="font-display">
          12
        </text>
      </g>
    </>
  );
}

function Envelope() {
  return (
    <>
      <path d="M48 62 100 24l52 38v6H48Z" fill="#a9d6c1" />
      <rect x="64" y="30" width="72" height="66" rx="6" fill={WHITE} />
      <path d="M100 38v32M90 47h20" stroke={ORANGE} strokeWidth="7" strokeLinecap="round" />
      <path d="M48 62v58a8 8 0 0 0 8 8h88a8 8 0 0 0 8-8V62l-52 36Z" fill={GREEN} />
      <path d="m50 126 37-37M150 126l-37-37" stroke={LEAF} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function ClinicCard() {
  return (
    <>
      <rect x="56" y="24" width="88" height="110" rx="10" fill={GREEN} />
      <rect x="64" y="34" width="72" height="92" rx="5" fill={WHITE} />
      <rect x="82" y="16" width="36" height="17" rx="6" fill={ORANGE} />
      <path d="M100 44v24M88 56h24" stroke={ORANGE} strokeWidth="8.5" strokeLinecap="round" />
      <path d="M70 92h12l6-12 9 22 7-14 4 4h22" stroke={LEAF} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 112h56" stroke={MINT} strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

const pictures: Record<DayId, { ground: string; art: () => React.JSX.Element }> = {
  restaurant: { ground: LILAC, art: Plate },
  shop: { ground: MINT, art: Cloth },
  school: { ground: PEACH, art: SchoolBag },
  hotel: { ground: LILAC, art: RoomKey },
  church: { ground: MINT, art: Envelope },
  clinic: { ground: PEACH, art: ClinicCard },
};

export function DayPicture({ id, className = "" }: { id: DayId; className?: string }) {
  const { ground, art: Art } = pictures[id];
  return (
    <svg
      viewBox="0 0 200 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
      style={{ background: ground }}
    >
      <Art />
    </svg>
  );
}
