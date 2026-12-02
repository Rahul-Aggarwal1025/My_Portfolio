/* Cover art for each post: small, real-data drawings shown on cards */
import Funnel from "./posts/Funnel";
import { MiniMap } from "../components/DegreeStrip";
import { LayoffsCover } from "./posts/layoffs/Charts";
import { TCS_MONTHLY, SECTORS, LEVELS } from "./posts/reviews/data";

const INK = "#1D222E";
const RED = "#d63031";

function TcsCover() {
  const rows = TCS_MONTHLY;
  const x = (i) => 12 + (i / (rows.length - 1)) * 276;
  const y = (v) => 18 + (1 - (v - 2.5) / 2.2) * 140;
  const d = (k) => rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`).join(" ");
  const iSep = rows.findIndex((r) => r[0] === "2025-09");
  return (
    <svg viewBox="0 0 300 175" className="cov" role="img" aria-label="TCS job-security rating plunges in 2025 while other employers stay flat">
      <path d={d(3)} fill="none" stroke="#c3c7cd" strokeWidth="3" strokeLinejoin="round" />
      <path d={d(2)} fill="none" stroke="#8a9099" strokeWidth="3" strokeLinejoin="round" />
      <path d={d(1)} fill="none" stroke={RED} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" className="cov-draw" pathLength="1" />
      <circle cx={x(iSep)} cy={y(rows[iSep][1])} r="7" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <text x={x(iSep) + 12} y={y(rows[iSep][1]) + 5} className="cov-t" fill={RED}>2.68</text>
      <text x="12" y="12" className="cov-k"><tspan fill={RED}>━</tspan> TCS job security</text>
    </svg>
  );
}

function TwoIndiasCover() {
  const x = (v) => 20 + ((v - 2.45) / 1.0) * 262;
  return (
    <svg viewBox="0 0 300 175" className="cov" role="img" aria-label="IT's promotions rating fell far more than other sectors">
      {SECTORS.map((s, i) => {
        const cy = 22 + i * 26;
        const c = s.hi ? RED : "#8a9099";
        return (
          <g key={s.s}>
            <line x1={x(s.a)} x2={x(s.b)} y1={cy} y2={cy} stroke={c} strokeWidth="6" strokeLinecap="round" opacity=".4" />
            <circle cx={x(s.a)} cy={cy} r="6.5" fill="#fff" stroke={c} strokeWidth="2.6" />
            <circle cx={x(s.b)} cy={cy} r="7" fill={c} stroke={INK} strokeWidth="1.6" />
            {!s.hi && <text x={x(Math.min(s.a, s.b)) - 12} y={cy + 4} textAnchor="end" className="cov-l">{s.s.split(/[ ,&]/)[0]}</text>}
          </g>
        );
      })}
      <text x={x(2.55) - 2} y="44" className="cov-t" fill={RED}>IT −0.36</text>
    </svg>
  );
}

function LadderCover() {
  return (
    <svg viewBox="0 0 300 175" className="cov" role="img" aria-label="A ladder whose top rung lost the most">
      <line x1="30" x2="30" y1="6" y2="170" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <line x1="78" x2="78" y1="6" y2="170" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      {LEVELS.map((l, i) => {
        const cy = 22 + i * 27;
        const w = (Math.abs(l.it) / 0.5) * 190;
        return (
          <g key={l.k}>
            {i === 0 ? (
              <>
                <path d={`M30,${cy} L50,${cy} l4,-6`} stroke={RED} strokeWidth="4.5" fill="none" strokeLinecap="round" />
                <path d={`M78,${cy} L58,${cy} l-3,5`} stroke={RED} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              </>
            ) : <line x1="30" x2="78" y1={cy} y2={cy} stroke={INK} strokeWidth="4.5" strokeLinecap="round" />}
            <rect x="96" y={cy - 7} width={w} height="14" rx="3" fill={i === 0 ? RED : i === 5 ? "#55efc4" : "#f3a3a3"} stroke={INK} strokeWidth="1.5" />
          </g>
        );
      })}
      <text x={96 + (0.45 / 0.5) * 190 - 4} y="12" textAnchor="end" className="cov-t" fill={RED}>top rung −0.45</text>
    </svg>
  );
}

const COVERS = {
  "what-survives-the-funnel": () => <Funnel compact />,
  "halfway-through-dseb": () => <MiniMap tall />,
  "fewer-layoffs-bigger-layoffs": () => <LayoffsCover />,
  "indias-safest-job": () => <TcsCover />,
  "two-indias-of-career-growth": () => <TwoIndiasCover />,
  "stuck-near-the-top": () => <LadderCover />,
};

export function Cover({ slug }) {
  const C = COVERS[slug];
  return C ? <C /> : <div className="cov-blank" />;
}
