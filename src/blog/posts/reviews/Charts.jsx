/* Charts for the three AmbitionBox posts. Plain SVG + CSS, no chart library. */
import { useMemo, useState } from "react";
import { useInViewOnce } from "../../hooks";
import { useCompact } from "../../../components/projects/util";
import {
  TCS_MONTHLY, FOUR_MONTHS, IT_YEARLY, SECTORS, MOVERS, CITIES, HALF_YEAR, LEVELS, IT_SECURITY,
} from "./data";

export const INK = "#1D222E";
export const RED = "#d63031";
const GREY = "#8a9099";
const LIGHT = "#c3c7cd";
const TEAL = "#0E9F9A";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (ym) => { const [y, m] = ym.split("-"); return `${MON[+m - 1]} ${y}`; };
const f2 = (v) => v.toFixed(2);
const sgn = (v) => (v > 0 ? `+${f2(v)}` : `−${f2(Math.abs(v))}`);
const line = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/* ── Shared: a strip of headline numbers ── */
export function StatStrip({ items, label = "By the numbers" }) {
  const [ref, seen] = useInViewOnce(0.3);
  return (
    <div ref={ref} className={`rv-stats ${seen ? "is-in" : ""}`} role="group" aria-label={label}>
      <div className="rv-stats__head">{label}</div>
      <div className="rv-stats__grid">
        {items.map((it, i) => (
          <div key={i} className={`rv-stat ${it.hot ? "is-hot" : ""}`} style={{ "--d": `${i * 90}ms` }}>
            <b>{it.v}</b>
            <span>{it.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Shared: "About the data" box ── */
export function Method({ children }) {
  return (
    <details className="rv-method">
      <summary><span>About the data</span><i aria-hidden="true">+</i></summary>
      <div className="rv-method__body">{children}</div>
    </details>
  );
}

/* ═════════════ Post 1: TCS ═════════════ */

/* Monthly job security, TCS vs other IT vs non-IT, with replay */
export function SecurityCollapse() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const [run, setRun] = useState(0);
  const rows = TCS_MONTHLY;
  const W = 860, H = 360, L = 42, R = 96, T = 40, B = 34;
  const iw = W - L - R, ih = H - T - B;
  const lo = 2.4, hi = 4.7;
  const x = (i) => L + (i / (rows.length - 1)) * iw;
  const y = (v) => T + ih - ((v - lo) / (hi - lo)) * ih;
  const pts = (k) => rows.map((r, i) => [x(i), y(r[k])]);
  const iMay = rows.findIndex((r) => r[0] === "2025-05");
  const iSep = rows.findIndex((r) => r[0] === "2025-09");
  const iJun = iMay + 1, iJul = iMay + 2;
  const last = rows[rows.length - 1];

  return (
    <figure ref={ref} className={`lc lc--wide rv-collapse ${seen ? "is-in" : ""}`}>
      <div className="lc-top">
        <figcaption className="lc-cap">Average job-security rating, out of 5, every month</figcaption>
        <button className="rv-btn" onClick={() => setRun((n) => n + 1)} aria-label="Replay the TCS line">
          <span aria-hidden="true">↻</span> Replay
        </button>
      </div>
      <div className="rv-scroll"><div className="lc-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="TCS job-security rating fell from 4.40 in May 2025 to 2.68 in September 2025; other IT and non-IT employers barely moved" onMouseLeave={() => setHover(null)}>
          <rect x={x(iMay)} y={T - 6} width={x(iSep) - x(iMay)} height={ih + 6} fill={RED} opacity=".07" />
          <text x={x(iSep) + 6} y={T + ih - 8} className="rv-band-t">← the four months</text>
          {[2.5, 3, 3.5, 4, 4.5].map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(29,34,46,.1)" strokeDasharray="3 4" />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" className="lc-ax">{t.toFixed(1)}</text>
            </g>
          ))}
          {["2024-01", "2024-07", "2025-01", "2025-07", "2026-01", "2026-07"].map((m) => {
            const i = rows.findIndex((r) => r[0] === m);
            return <text key={m} x={x(i)} y={H - 10} textAnchor="middle" className="lc-ax">{monthLabel(m)}</text>;
          })}
          {[[iJun, "Jun 2025: bench rules", "end", -8], [iJul, "Late Jul: 12,261 cuts announced", "start", 8]].map(([i, t, a, dx]) => (
            <g key={t}>
              <line x1={x(i)} x2={x(i)} y1={T - 18} y2={T + ih} stroke={INK} strokeWidth="1" strokeDasharray="3 3" opacity=".5" />
              <text x={x(i) + dx} y={T - 22} textAnchor={a} className="rv-ev">{t}</text>
            </g>
          ))}
          <path d={line(pts(3))} fill="none" stroke={LIGHT} strokeWidth="2.6" strokeLinejoin="round" />
          <path d={line(pts(2))} fill="none" stroke={GREY} strokeWidth="2.6" strokeLinejoin="round" />
          <path key={run} d={line(pts(1))} pathLength="1" className="rv-draw" fill="none" stroke={RED} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round" />
          {rows.map((r, i) => (
            <circle key={`${run}-${i}`} className="rv-dot" cx={x(i)} cy={y(r[1])} r={i === iMay || i === iSep ? 6 : 3.4}
              fill={i === iMay || i === iSep ? "#fff" : RED} stroke={i === iMay || i === iSep ? RED : "none"} strokeWidth="3"
              style={{ animationDelay: `${0.2 + (i / rows.length) * 1.6}s` }} />
          ))}
          <text x={x(iMay)} y={y(4.40) - 14} textAnchor="middle" className="rv-num" fill={RED}>4.40</text>
          <text x={x(iSep) - 12} y={y(2.68) + 6} textAnchor="end" className="rv-num" fill={RED}>2.68</text>
          <text x={W - R + 10} y={y(last[1]) + 18} className="rv-end" fill={RED}>TCS {f2(last[1])}</text>
          <text x={W - R + 10} y={y(last[2]) - 6} className="rv-end" fill="#565b63">Other IT</text>
          <text x={W - R + 10} y={y(last[3]) + 4} className="rv-end" fill="#747a83">Non-IT</text>
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + ih} stroke={INK} strokeWidth="1.2" />}
          {rows.map((r, i) => (
            <rect key={r[0]} x={x(i) - iw / rows.length / 2} y={T} width={iw / rows.length} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />
          ))}
        </svg>
        {hover != null && (
          <div className="lc-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
            <b>{monthLabel(rows[hover][0])}</b>
            <span><i className="sw" style={{ background: RED }} />TCS {f2(rows[hover][1])}</span>
            <span><i className="sw" style={{ background: GREY }} />Other IT {f2(rows[hover][2])}</span>
            <span><i className="sw" style={{ background: LIGHT }} />Non-IT {f2(rows[hover][3])}</span>
          </div>
        )}
      </div></div>
      <p className="lc-note">Hover for any month. Labelled points are exact; the rest are read off the published chart. The July 2026 point rests on 786 TCS reviews.</p>
    </figure>
  );
}

/* The four months, one column each */
export function FourMonths() {
  const [ref, seen] = useInViewOnce(0.35);
  const lo = 2.4, hi = 4.6;
  return (
    <figure ref={ref} className={`lc rv-four ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">TCS job-security rating, May to September 2025</figcaption>
      <ol className="rv-four__cols">
        {FOUR_MONTHS.map((m, i) => {
          const prev = FOUR_MONTHS[i - 1];
          return (
            <li key={m.m} className={`rv-four__col ${i === FOUR_MONTHS.length - 1 ? "is-low" : ""}`} style={{ "--h": `${((m.v - lo) / (hi - lo)) * 100}%`, "--d": `${i * 160}ms` }}>
              {prev ? <span className="rv-four__delta">{sgn(m.v - prev.v)}</span> : <span className="rv-four__delta is-blank" />}
              <span className="rv-four__v">{f2(m.v)}</span>
              <span className="rv-four__bar"><span /></span>
              <span className="rv-four__m">{m.m}</span>
              <span className="rv-four__ev">{m.ev}</span>
            </li>
          );
        })}
      </ol>
      <p className="lc-note">Bars start at 2.4, not zero, so the steps are easy to compare. Every month drew 1,400 to 2,500 TCS reviews, no more than usual.</p>
    </figure>
  );
}

/* IT's job-security premium over everyone else, yearly */
export function SafetyPremium() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const rows = IT_YEARLY;
  const c = useCompact("(max-width: 600px)");
  const W = c ? 370 : 640, H = 330, L = c ? 32 : 42, R = c ? 42 : 70, T = 30, B = 32;
  const iw = W - L - R, ih = H - T - B;
  const lo = 3.3, hi = 4.3;
  const x = (i) => L + (i / (rows.length - 1)) * iw;
  const y = (v) => T + ih - ((v - lo) / (hi - lo)) * ih;

  // Shade the gap between the lines: red where IT is above, grey where below
  const areas = useMemo(() => {
    const out = [];
    for (let i = 0; i < rows.length - 1; i++) {
      const [, a0, b0] = rows[i], [, a1, b1] = rows[i + 1];
      const d0 = a0 - b0, d1 = a1 - b1;
      if (d0 * d1 >= 0) {
        out.push({ up: d0 + d1 >= 0, pts: [[x(i), y(a0)], [x(i + 1), y(a1)], [x(i + 1), y(b1)], [x(i), y(b0)]] });
      } else {
        const t = d0 / (d0 - d1), xc = x(i) + t * (x(i + 1) - x(i)), yc = y(a0 + t * (a1 - a0));
        out.push({ up: d0 > 0, pts: [[x(i), y(a0)], [xc, yc], [x(i), y(b0)]] });
        out.push({ up: d1 > 0, pts: [[xc, yc], [x(i + 1), y(a1)], [x(i + 1), y(b1)]] });
      }
    }
    return out;
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <figure ref={ref} className={`lc rv-premium ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Job-security rating, out of 5: IT employers vs all others</figcaption>
      <div><div className="lc-plot rv-fit">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="IT employers rated job security above everyone else until 2023 and below them since" onMouseLeave={() => setHover(null)}>
          {[3.4, 3.6, 3.8, 4.0, 4.2].map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(29,34,46,.1)" strokeDasharray="3 4" />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" className="lc-ax">{t.toFixed(1)}</text>
            </g>
          ))}
          {areas.map((a, i) => (
            <polygon key={i} className="rv-area" points={a.pts.map((p) => p.join(",")).join(" ")} fill={a.up ? RED : GREY} opacity={a.up ? 0.16 : 0.2} />
          ))}
          {!c && <><text x={x(4.6)} y={y(4.02)} textAnchor="middle" className="rv-area-t" fill={RED}>IT premium</text>
          <text x={x(8.46)} y={y(3.64)} textAnchor="middle" className="rv-area-t" fill="#4d525a">IT discount</text></>}
          <path d={line(rows.map((r, i) => [x(i), y(r[2])]))} pathLength="1" className="rv-draw" fill="none" stroke={GREY} strokeWidth="3.2" strokeLinejoin="round" />
          <path d={line(rows.map((r, i) => [x(i), y(r[1])]))} pathLength="1" className="rv-draw" fill="none" stroke={RED} strokeWidth="4" strokeLinejoin="round" />
          {rows.map((r, i) => (
            <g key={r[0]}>
              <circle cx={x(i)} cy={y(r[2])} r={hover === i ? 6 : 4} fill={GREY} stroke="#fff" strokeWidth="1.5" />
              <circle cx={x(i)} cy={y(r[1])} r={hover === i ? 6.5 : 4.5} fill={RED} stroke="#fff" strokeWidth="1.5" />
              {i % 3 === 0 || i === rows.length - 1 ? <text x={x(i)} y={H - 10} textAnchor="middle" className="lc-ax">{r[0]}{i === rows.length - 1 ? "*" : ""}</text> : null}
            </g>
          ))}
          <text x={x(5)} y={y(4.21) - 12} textAnchor="middle" className="rv-num" fill={RED}>IT 4.21</text>
          <text x={x(5)} y={y(3.93) + 22} textAnchor="middle" className="rv-num rv-num--sm" fill="#5f646c">3.93</text>
          <text x={W - R + 10} y={y(3.72) + 4} className="rv-end" fill="#5f646c">3.72</text>
          <text x={W - R + 10} y={y(3.39) + 4} className="rv-end" fill={RED}>3.39</text>
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + ih} stroke={INK} strokeWidth="1.2" />}
          {rows.map((r, i) => (
            <rect key={`h${r[0]}`} x={x(i) - iw / (rows.length - 1) / 2} y={T} width={iw / (rows.length - 1)} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />
          ))}
        </svg>
        {hover != null && (
          <div className="lc-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
            <b>{rows[hover][0]}{hover === rows.length - 1 ? " (Jan–Jul)" : ""}</b>
            <span><i className="sw" style={{ background: RED }} />IT {f2(rows[hover][1])}</span>
            <span><i className="sw" style={{ background: GREY }} />Others {f2(rows[hover][2])}</span>
            <span>Gap {sgn(rows[hover][1] - rows[hover][2])}</span>
          </div>
        )}
      </div></div>
      <p className="lc-note">*2026 is January to July. Leave TCS out and IT still falls from 4.05 (2022) to 3.43 (2026).</p>
    </figure>
  );
}

/* ═════════════ Post 2: Two Indias ═════════════ */

/* Dumbbells: promotions rating by sector, then vs now */
export function SectorDumbbell() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const c = useCompact("(max-width: 600px)");
  const W = c ? 370 : 760, rowH = c ? 64 : 54, T = 46, L = c ? 40 : 250, R = c ? 74 : 80;
  const H = T + SECTORS.length * rowH + 30;
  const lo = 2.4, hi = 3.45;
  const x = (v) => L + ((v - lo) / (hi - lo)) * (W - L - R);
  return (
    <figure ref={ref} className={`lc lc--wide ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Average promotions rating, out of 5, by sector</figcaption>
      <div className="rv-legend">
        <span><i className="rv-legend__hollow" />Jul 2022 – Jun 2023</span>
        <span><i className="rv-legend__solid" />Aug 2025 – Jul 2026</span>
      </div>
      <div><svg viewBox={`0 0 ${W} ${H}`} className="rv-svg rv-fit" role="img" aria-label="IT promotions rating fell 0.36 points; other sectors moved between minus 0.12 and plus 0.02" onMouseLeave={() => setHover(null)}>
        {[2.4, 2.6, 2.8, 3.0, 3.2, 3.4].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={T - 18} y2={H - 26} stroke="rgba(29,34,46,.09)" />
            <text x={x(t)} y={H - 8} textAnchor="middle" className="lc-ax">{t.toFixed(1)}</text>
          </g>
        ))}
        <text x={W - 6} y={T - 22} textAnchor="end" className="rv-colh">Change</text>
        {SECTORS.map((s, i) => {
          const cy = T + i * rowH + rowH / 2 - 10;
          const col = s.hi ? RED : GREY;
          const dim = hover != null && hover !== i;
          return (
            <g key={s.s} style={{ opacity: dim ? 0.25 : 1, transition: "opacity .2s" }} onMouseEnter={() => setHover(i)}>
              <rect x={0} y={cy - rowH / 2} width={W} height={rowH} fill="transparent" />
              <text x={c ? 0 : L - 24} y={c ? cy - 20 : cy + 5} textAnchor={c ? "start" : "end"} className={`rv-rowl ${s.hi ? "is-hi" : ""}`}>{s.s}</text>
              <line x1={x(s.a)} x2={x(s.b)} y1={cy} y2={cy} stroke={col} strokeWidth="7" strokeLinecap="round" opacity=".35" className="rv-grow" style={{ "--d": `${i * 90}ms` }} />
              <circle cx={x(s.a)} cy={cy} r="8" fill="#fff" stroke={col} strokeWidth="3" />
              <g className="rv-slide" style={{ "--dx": `${x(s.b) - x(s.a)}px`, "--d": `${i * 90}ms` }}>
                <circle cx={x(s.a)} cy={cy} r="8.5" fill={col} stroke={INK} strokeWidth="1.6" />
              </g>
              <text x={x(Math.min(s.a, s.b)) - 16} y={cy + 5} textAnchor="end" className="rv-val" fill={s.hi ? RED : "#5f646c"}>{f2(s.b)}</text>
              <text x={W - 6} y={cy + 5} textAnchor="end" className={`rv-chg ${s.hi ? "is-hi" : ""}`}>{sgn(s.b - s.a)}</text>
            </g>
          );
        })}
      </svg></div>
      <p className="lc-note">Hollow dot: first year after AmbitionBox changed its review form. Solid dot: the latest twelve months. Education is left out: only 192 recent reviews.</p>
    </figure>
  );
}

/* Half-yearly promotions rating, tech vs non-tech companies, across the 2022 form change */
export function HalfYearTrend() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const { labels, tech, rest, formChange } = HALF_YEAR;
  const W = 860, H = 330, L = 42, R = 92, T = 34, B = 34;
  const iw = W - L - R, ih = H - T - B;
  const lo = 2.4, hi = 3.8;
  const x = (i) => L + (i / (labels.length - 1)) * iw;
  const y = (v) => T + ih - ((v - lo) / (hi - lo)) * ih;
  const xb = (x(formChange - 1) + x(formChange)) / 2;
  const n = labels.length - 1;
  return (
    <figure ref={ref} className={`lc lc--wide ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Promotions rating every half-year: tech companies vs everyone else</figcaption>
      <div className="rv-scroll"><div className="lc-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Both groups drop at the mid-2022 form change; afterwards tech keeps falling while others stay flat" onMouseLeave={() => setHover(null)}>
          <rect x={xb} y={T - 4} width={W - R - xb} height={ih + 4} fill={INK} opacity=".035" />
          <line x1={xb} x2={xb} y1={T - 14} y2={T + ih} stroke={INK} strokeDasharray="4 3" opacity=".55" />
          <text x={xb + 8} y={T - 4} className="rv-ev">Review form changed, mid-2022 (everyone drops ~0.28)</text>
          {[2.5, 2.8, 3.1, 3.4, 3.7].map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(29,34,46,.1)" strokeDasharray="3 4" />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" className="lc-ax">{t.toFixed(1)}</text>
            </g>
          ))}
          {labels.map((l, i) => (l.startsWith("H1") && i % 2 === 1 ? <text key={l} x={x(i)} y={H - 10} textAnchor="middle" className="lc-ax">{l.slice(3)}</text> : null))}
          {[["rest", rest, GREY], ["tech", tech, RED]].map(([k, s, c]) => (
            <g key={k}>
              <path d={line(s.slice(0, formChange).map((r, i) => [x(i), y(r[0])]))} pathLength="1" className="rv-draw" fill="none" stroke={c} strokeWidth="3.4" strokeLinejoin="round" opacity=".55" />
              <path d={line(s.slice(formChange).map((r, i) => [x(i + formChange), y(r[0])]))} pathLength="1" className="rv-draw rv-draw--late" fill="none" stroke={c} strokeWidth="4" strokeLinejoin="round" />
              {s.map((r, i) => <circle key={i} cx={x(i)} cy={y(r[0])} r={hover === i ? 6 : 3.6} fill={c} stroke="#fff" strokeWidth="1.4" />)}
            </g>
          ))}
          <text x={x(formChange)} y={y(tech[formChange][0]) - 12} textAnchor="middle" className="rv-num rv-num--sm" fill={RED}>{f2(tech[formChange][0])}</text>
          <text x={W - R + 10} y={y(tech[n][0]) + 5} className="rv-end" fill={RED}>Tech {f2(tech[n][0])}</text>
          <text x={W - R + 10} y={y(rest[n][0]) + 5} className="rv-end" fill="#5f646c">Others {f2(rest[n][0])}</text>
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + ih} stroke={INK} strokeWidth="1.2" />}
          {labels.map((l, i) => <rect key={l} x={x(i) - iw / n / 2} y={T} width={iw / n} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />)}
        </svg>
        {hover != null && (
          <div className="lc-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
            <b>{labels[hover]}</b>
            <span><i className="sw" style={{ background: RED }} />Tech {f2(tech[hover][0])} · {tech[hover][1].toLocaleString("en-IN")} reviews</span>
            <span><i className="sw" style={{ background: GREY }} />Others {f2(rest[hover][0])} · {rest[hover][1].toLocaleString("en-IN")} reviews</span>
          </div>
        )}
      </div></div>
      <p className="lc-note">The drop at the dashed line is the form change, not the economy, so only compare within each side of it. Reviews with an Indian location; companies split by whether they are tech firms.</p>
    </figure>
  );
}

/* The employer, not the job */
export function EmployerSplit() {
  const [ref, seen] = useInViewOnce(0.3);
  const rows = [
    { g: "By sector", a: ["Tech employers", -0.62], b: ["Everyone else", -0.33] },
    { g: "By size", a: ["More than 10,000 staff", -0.49], b: ["Fewer than 1,000 staff", -0.22] },
  ];
  const w = (v) => `${(Math.abs(v) / 0.7) * 100}%`;
  return (
    <figure ref={ref} className={`lc rv-split ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">995 employers with 30+ reviews before and after mid-2022</figcaption>
      <div className="rv-split__grid">
        <div className="rv-split__big">
          <b>87%</b>
          <span>saw their own promotions rating fall</span>
          <span className="rv-split__ring" style={{ "--p": 87 }} aria-hidden="true" />
        </div>
        <div className="rv-split__rows">
          {rows.map((r, i) => (
            <div key={r.g} className="rv-split__pair" style={{ "--d": `${i * 200}ms` }}>
              <h4>{r.g}: average change</h4>
              {[r.a, r.b].map(([l, v], j) => (
                <div key={l} className={`rv-split__row ${j === 0 ? "is-hi" : ""}`}>
                  <span className="rv-split__l">{l}</span>
                  <span className="rv-split__bar"><span style={{ width: w(v) }} /></span>
                  <span className="rv-split__v">{sgn(v)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

/* Biggest movers since 2022 */
export function Movers() {
  const [ref, seen] = useInViewOnce(0.3);
  const max = 0.95;
  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Biggest movers: change in promotions rating since Jul 2022 – Jun 2023</figcaption>
      <ol className="rv-movers">
        {MOVERS.map(([name, v], i) => (
          <li key={name} className={v > 0 ? "is-up" : "is-down"} style={{ "--w": `${(Math.abs(v) / max) * 100}%`, "--d": `${i * 60}ms` }}>
            <span className="rv-movers__n">{name}</span>
            <span className="rv-movers__track">
              <span className="rv-movers__neg">{v < 0 && <span className="rv-movers__bar"><em>{sgn(v)}</em></span>}</span>
              <span className="rv-movers__pos">{v > 0 && <span className="rv-movers__bar"><em>{sgn(v)}</em></span>}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="lc-note">Employers with 400+ reviews in each period. ITC Infotech shows the IT slide is not universal.</p>
    </figure>
  );
}

/* City ranks: before vs latest, linked when a city is in both top tens */
export function CityBump() {
  const [mode, setMode] = useState("low");
  const [hover, setHover] = useState(null);
  const [ref, seen] = useInViewOnce(0.3);
  const { before, after } = CITIES[mode];
  const W = 640, rowH = 34, T = 44, X1 = 200, X2 = 440;
  const H = T + before.length * rowH + 6;
  const yr = (i) => T + i * rowH + rowH / 2;
  const accent = mode === "low" ? RED : TEAL;
  return (
    <figure ref={ref} className={`lc rv-bump ${seen ? "is-in" : ""}`} key={mode}>
      <div className="lc-top">
        <figcaption className="lc-cap">City rankings for promotions rating</figcaption>
        <div className="lc-seg" role="tablist" aria-label="Which end of the ranking">
          <button role="tab" aria-selected={mode === "low"} className={mode === "low" ? "on" : ""} onClick={() => setMode("low")}>Lowest 10</button>
          <button role="tab" aria-selected={mode === "high"} className={mode === "high" ? "on" : ""} onClick={() => setMode("high")}>Highest 10</button>
        </div>
      </div>
      <div className="rv-scroll"><svg viewBox={`0 0 ${W} ${H}`} className="rv-svg" role="img" aria-label={`${mode === "low" ? "Lowest" : "Highest"} ten cities before July 2022 and in the latest year`} onMouseLeave={() => setHover(null)}>
        <text x={X1} y={18} textAnchor="end" className="rv-colh">Before Jul 2022</text>
        <text x={X2} y={18} className="rv-colh">Latest year</text>
        {before.map(([c], i) => {
          const j = after.findIndex(([d]) => d === c);
          if (j < 0) return null;
          const on = hover === c;
          return (
            <path key={c} className="rv-bump__link" d={`M${X1 + 14},${yr(i)} C${(X1 + X2) / 2},${yr(i)} ${(X1 + X2) / 2},${yr(j)} ${X2 - 14},${yr(j)}`}
              fill="none" stroke={accent} strokeWidth={on ? 5 : 3} opacity={hover && !on ? 0.12 : 0.75} style={{ "--d": `${i * 70}ms` }} />
          );
        })}
        {[[before, X1, "end"], [after, X2, "start"]].map(([list, X, a], side) => list.map(([c, v], i) => {
          const both = (side ? before : after).some(([d]) => d === c);
          const on = hover === c;
          const dim = hover && !on;
          return (
            <g key={`${side}${c}`} onMouseEnter={() => setHover(c)} style={{ opacity: dim ? 0.3 : 1, transition: "opacity .2s", cursor: "default" }}>
              <rect x={a === "end" ? 0 : X - 16} y={yr(i) - rowH / 2} width={a === "end" ? X + 16 : W - X + 16} height={rowH} fill="transparent" />
              <circle cx={X + (a === "end" ? 14 : -14)} cy={yr(i)} r="6" fill={both ? accent : "#fff"} stroke={INK} strokeWidth="1.6" />
              <text x={X + (a === "end" ? -2 : 2)} y={yr(i) + 5} textAnchor={a} className={`rv-bump__t ${both ? "" : "is-solo"}`}>
                {a === "end" ? <><tspan className="rv-bump__r">{i + 1}</tspan> {c} <tspan className="rv-bump__v">{f2(v)}</tspan></> : <><tspan className="rv-bump__v">{f2(v)}</tspan> {c} <tspan className="rv-bump__r">{i + 1}</tspan></>}
              </text>
            </g>
          );
        }))}
      </svg></div>
      <p className="lc-note">
        {mode === "low" ? "Rank 1 is the lowest. " : ""}Linked dots are cities in both top tens; hollow dots dropped in or out.
        42 cities with 1,000+ reviews before July 2022 and 300+ in the latest year.
      </p>
    </figure>
  );
}

/* ═════════════ Post 3: Seniority ═════════════ */

/* The ladder: change in promotions rating by rung */
export function Ladder() {
  const [ref, seen] = useInViewOnce(0.3);
  const [show, setShow] = useState("both");
  const [hover, setHover] = useState(null);
  const W = 760, rowH = 64, T = 40, B = 24;
  const H = T + LEVELS.length * rowH + B;
  const RX1 = 34, RX2 = 92, BX = 360, BW = 360, max = 0.5;
  const yr = (i) => T + i * rowH + rowH / 2;
  return (
    <figure ref={ref} className={`lc lc--wide rv-ladder ${seen ? "is-in" : ""}`}>
      <div className="lc-top">
        <figcaption className="lc-cap">Change in promotions rating since mid-2022, by rung</figcaption>
        <div className="lc-seg" role="tablist" aria-label="Which employers">
          {[["it", "IT"], ["other", "Non-IT"], ["both", "Both"]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={show === k} className={show === k ? "on" : ""} onClick={() => setShow(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="rv-scroll"><svg viewBox={`0 0 ${W} ${H}`} className="rv-svg" role="img" aria-label="At IT employers the top rung lost 0.45 points and entry level lost 0.07" onMouseLeave={() => setHover(null)}>
        <line x1={RX1} x2={RX1} y1={T - 10} y2={H - 6} stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <line x1={RX2} x2={RX2} y1={T - 10} y2={H - 6} stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <text x={(RX1 + RX2) / 2} y={T - 22} textAnchor="middle" className="rv-colh">TOP</text>
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((t) => (
          <g key={t}>
            <line x1={BX + (t / max) * BW} x2={BX + (t / max) * BW} y1={T - 12} y2={H - B} stroke="rgba(29,34,46,.09)" />
            <text x={BX + (t / max) * BW} y={T - 18} textAnchor="middle" className="lc-ax">{t ? `−${t.toFixed(1)}` : "0"}</text>
          </g>
        ))}
        {LEVELS.map((l, i) => {
          const cy = yr(i);
          const dim = hover != null && hover !== i;
          const cracked = l.it <= -0.4;
          return (
            <g key={l.k} style={{ opacity: dim ? 0.3 : 1, transition: "opacity .2s" }} onMouseEnter={() => setHover(i)}>
              <rect x={0} y={cy - rowH / 2} width={W} height={rowH} fill="transparent" />
              {cracked ? (
                <>
                  <path d={`M${RX1},${cy} L${(RX1 + RX2) / 2 - 3},${cy} l4,-6`} stroke={RED} strokeWidth="5" fill="none" strokeLinecap="round" />
                  <path d={`M${RX2},${cy} L${(RX1 + RX2) / 2 + 5},${cy} l-3,5`} stroke={RED} strokeWidth="5" fill="none" strokeLinecap="round" />
                </>
              ) : (
                <line x1={RX1} x2={RX2} y1={cy} y2={cy} stroke={INK} strokeWidth="5" strokeLinecap="round" />
              )}
              <text x={RX2 + 22} y={cy - 2} className="rv-rowl">{l.k}</text>
              <text x={RX2 + 22} y={cy + 16} className="rv-rowd">{l.d}</text>
              {(show === "it" || show === "both") && (
                <g>
                  <rect className="rv-hbar" x={BX} y={show === "both" ? cy - 15 : cy - 11} width={(Math.abs(l.it) / max) * BW} height={show === "both" ? 13 : 22} rx="3" fill={RED} stroke={INK} strokeWidth="1.4" style={{ "--d": `${i * 80}ms` }} />
                  <text x={BX + (Math.abs(l.it) / max) * BW + 8} y={show === "both" ? cy - 4 : cy + 5} className="rv-val" fill={RED}>{sgn(l.it)}</text>
                </g>
              )}
              {(show === "other" || show === "both") && (
                <g>
                  <rect className="rv-hbar" x={BX} y={show === "both" ? cy + 2 : cy - 11} width={(Math.abs(l.other) / max) * BW} height={show === "both" ? 13 : 22} rx="3" fill={LIGHT} stroke={INK} strokeWidth="1.4" style={{ "--d": `${i * 80 + 40}ms` }} />
                  <text x={BX + (Math.abs(l.other) / max) * BW + 8} y={show === "both" ? cy + 13 : cy + 5} className="rv-val" fill="#5f646c">{sgn(l.other)}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg></div>
      <div className="rv-legend rv-legend--foot">
        <span><i style={{ background: RED }} />IT employers</span>
        <span><i style={{ background: LIGHT }} />All other employers</span>
      </div>
      <p className="lc-note">Jul 2022 – Jun 2023 vs Aug 2025 – Jul 2026. Seniority is read from the words in each reviewer's job title.</p>
    </figure>
  );
}

/* Job security at IT employers, before vs now, by level */
export function SecurityFlip() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const W = 700, rowH = 52, T = 50, L = 190, R = 40;
  const H = T + IT_SECURITY.length * rowH + 30;
  const lo = 2.9, hi = 4.15;
  const x = (v) => L + ((v - lo) / (hi - lo)) * (W - L - R);
  const entry = IT_SECURITY.find((r) => r.entry);
  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Job-security rating at IT employers, out of 5</figcaption>
      <div className="rv-legend">
        <span><i className="rv-legend__hollow" />Before Jul 2022</span>
        <span><i className="rv-legend__solid" />Latest 12 months</span>
      </div>
      <div className="rv-scroll"><svg viewBox={`0 0 ${W} ${H}`} className="rv-svg" role="img" aria-label="Before mid-2022 senior IT staff felt about as secure as juniors; now every level above entry feels less secure" onMouseLeave={() => setHover(null)}>
        {[3.0, 3.5, 4.0].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={T - 14} y2={H - 26} stroke="rgba(29,34,46,.09)" />
            <text x={x(t)} y={H - 8} textAnchor="middle" className="lc-ax">{t.toFixed(1)}</text>
          </g>
        ))}
        <line x1={x(entry.b)} x2={x(entry.b)} y1={T - 26} y2={H - 26} stroke={TEAL} strokeWidth="2" strokeDasharray="5 4" />
        <text x={x(entry.b) + 6} y={T - 30} className="rv-ev" fill={TEAL}>entry level today: {f2(entry.b)}</text>
        {IT_SECURITY.map((r, i) => {
          const cy = T + i * rowH + rowH / 2 - 8;
          const c = r.entry ? TEAL : RED;
          const dim = hover != null && hover !== i;
          return (
            <g key={r.k} style={{ opacity: dim ? 0.25 : 1, transition: "opacity .2s" }} onMouseEnter={() => setHover(i)}>
              <rect x={0} y={cy - rowH / 2} width={W} height={rowH} fill="transparent" />
              <text x={L - 22} y={cy + 5} textAnchor="end" className={`rv-rowl ${r.entry ? "is-entry" : ""}`}>{r.k}</text>
              <line x1={x(r.a)} x2={x(r.b)} y1={cy} y2={cy} stroke={c} strokeWidth="7" strokeLinecap="round" opacity=".32" className="rv-grow" style={{ "--d": `${i * 90}ms` }} />
              <circle cx={x(r.a)} cy={cy} r="8" fill="#fff" stroke={c} strokeWidth="3" />
              <g className="rv-slide" style={{ "--dx": `${x(r.b) - x(r.a)}px`, "--d": `${i * 90}ms` }}>
                <circle cx={x(r.a)} cy={cy} r="8.5" fill={c} stroke={INK} strokeWidth="1.6" />
              </g>
              <text x={x(r.b) - 16} y={cy + 5} textAnchor="end" className="rv-val" fill={c}>{f2(r.b)}</text>
              {hover === i && <text x={x(r.a) + 14} y={cy + 5} className="rv-val" fill="#5f646c">was {f2(r.a)} ({sgn(r.b - r.a)})</text>}
            </g>
          );
        })}
      </svg></div>
      <p className="lc-note">Job security is a measure the 2022 form change barely touched, so here "before" is all reviews up to June 2022. Top-brass groups are small: about 600 to 1,000 reviews per period.</p>
    </figure>
  );
}

/* Pay barely moved; promotions did */
export function PayVsLadder() {
  const [ref, seen] = useInViewOnce(0.3);
  const W = 720, H = 220, L = 150, R = 30;
  const lo = -0.5, hi = 0.08;
  const x = (v) => L + ((v - lo) / (hi - lo)) * (W - L - R);
  const rows = [
    { l: "Promotions, IT", c: RED, vals: LEVELS.map((r) => r.it), y: 84 },
    { l: "Promotions, non-IT", c: GREY, vals: LEVELS.map((r) => r.other), y: 136 },
  ];
  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Change since 2022–23, every seniority level</figcaption>
      <div className="rv-scroll"><svg viewBox={`0 0 ${W} ${H}`} className="rv-svg" role="img" aria-label="Pay ratings moved between minus 0.10 and plus 0.03 at every level, while promotion ratings fell up to 0.45">
        {[-0.5, -0.4, -0.3, -0.2, -0.1, 0].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={30} y2={H - 40} stroke={t === 0 ? INK : "rgba(29,34,46,.1)"} strokeWidth={t === 0 ? 1.6 : 1} />
            <text x={x(t)} y={H - 22} textAnchor="middle" className="lc-ax">{t === 0 ? "0" : `−${Math.abs(t).toFixed(1)}`}</text>
          </g>
        ))}
        <rect className="rv-payband" x={x(-0.10)} y={34} width={x(0.03) - x(-0.10)} height={H - 80} rx="8" fill="#ffeaa7" stroke={INK} strokeWidth="1.6" />
        <text x={x(0.03)} y={22} textAnchor="end" className="rv-ev">Pay ratings moved only inside this band: −0.10 to +0.03</text>
        {rows.map((r, ri) => (
          <g key={r.l}>
            <text x={L - 18} y={r.y + 5} textAnchor="end" className="rv-rowl">{r.l}</text>
            <line x1={x(Math.min(...r.vals))} x2={x(Math.max(...r.vals))} y1={r.y} y2={r.y} stroke={r.c} strokeWidth="2" opacity=".5" />
            {r.vals.map((v, i) => (
              <circle key={i} className="rv-pop" cx={x(v)} cy={r.y} r="8" fill={r.c} stroke={INK} strokeWidth="1.4" opacity=".9" style={{ "--d": `${ri * 300 + i * 70}ms` }}>
                <title>{LEVELS[i].k}: {sgn(v)}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg></div>
      <p className="lc-note">Each dot is one seniority level. Hover a dot for its level. Promotion ratings fell well outside the narrow band where pay ratings moved.</p>
    </figure>
  );
}
