/* Charts for "Fewer layoffs, bigger layoffs". Plain SVG, no chart library. */
import { useState } from "react";
import { useInViewOnce } from "../../hooks";
import DATA from "./data.json";

const INK = "#1D222E";
const CORAL = "#ff7675";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (n) => n.toLocaleString("en-US");
const monthLabel = (ym) => { const [y, m] = ym.split("-"); return `${MON[+m - 1]} ${y}`; };

/* ── 1. Monthly: toggle between number of layoffs and number of people ── */
export function MonthlyChart() {
  const [mode, setMode] = useState("e"); // e = events, p = people
  const [hover, setHover] = useState(null);
  const [ref, seen] = useInViewOnce(0.3);
  const rows = DATA.monthly;
  const W = 860, H = 300, L = 48, R = 12, T = 18, B = 30;
  const iw = W - L - R, ih = H - T - B;
  const bw = iw / rows.length;
  const key = mode === "e" ? 1 : 2;
  const ticks = mode === "e" ? [0, 100, 200, 300] : [0, 30000, 60000, 90000];
  const top = mode === "e" ? 300 : 90000;
  const hi = mode === "e" ? "2023-01" : "2026-03";
  const hiRow = rows.find((r) => r[0] === hi);
  const hiI = rows.indexOf(hiRow);

  return (
    <figure ref={ref} className={`lc lc--wide ${seen ? "is-in" : ""}`}>
      <div className="lc-top">
        <figcaption className="lc-cap">Every month, March 2020 to May 2026</figcaption>
        <div className="lc-seg" role="tablist" aria-label="What to count">
          <button role="tab" aria-selected={mode === "e"} className={mode === "e" ? "on" : ""} onClick={() => setMode("e")}>Layoffs</button>
          <button role="tab" aria-selected={mode === "p"} className={mode === "p" ? "on" : ""} onClick={() => setMode("p")}>People laid off</button>
        </div>
      </div>
      <div className="lc-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={mode === "e" ? "Number of layoff events per month" : "Number of people laid off per month"} onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => {
            const y = T + ih - (t / top) * ih;
            return (
              <g key={t}>
                <line x1={L} x2={W - R} y1={y} y2={y} stroke="rgba(29,34,46,.1)" strokeDasharray={t ? "3 4" : "0"} />
                <text x={L - 8} y={y + 4} textAnchor="end" className="lc-ax">{t >= 1000 ? `${t / 1000}k` : t}</text>
              </g>
            );
          })}
          {rows.map((r, i) => {
            const v = r[key];
            const h = Math.max(v > 0 ? 1.5 : 0, (v / top) * ih);
            const isHi = r[0] === hi;
            return (
              <g key={r[0]} onMouseEnter={() => setHover(i)}>
                <rect x={L + i * bw} y={T} width={bw} height={ih} fill="transparent" />
                <rect
                  className="lc-bar"
                  x={L + i * bw + 1}
                  y={T + ih - h}
                  width={Math.max(1, bw - 2)}
                  height={h}
                  rx="1.5"
                  fill={hover === i ? INK : isHi ? CORAL : r[0] >= "2025-01" ? "#fab1a0" : "#ffd6cf"}
                  stroke={isHi || hover === i ? INK : "none"}
                  strokeWidth="1.2"
                  style={{ transitionDelay: seen ? `${i * 6}ms` : "0ms" }}
                />
              </g>
            );
          })}
          {[2021, 2022, 2023, 2024, 2025, 2026].map((y) => {
            const i = rows.findIndex((r) => r[0] === `${y}-01`);
            return <text key={y} x={L + i * bw} y={H - 8} className="lc-ax">{y}</text>;
          })}
          {hiRow && (
            <g className="lc-anno" pointerEvents="none">
              <line x1={L + hiI * bw + bw / 2} x2={L + hiI * bw + bw / 2} y1={T + ih - (hiRow[key] / top) * ih - 6} y2={T + 6} stroke={INK} strokeWidth="1.2" strokeDasharray="2 3" />
              <text x={L + hiI * bw + bw / 2 + (mode === "e" ? 8 : -8)} y={T + 12} textAnchor={mode === "e" ? "start" : "end"} className="lc-anno-t">
                {mode === "e" ? `Jan 2023: ${hiRow[1]} layoffs in one month` : `Mar 2026: ${fmt(hiRow[2])} people from ${hiRow[1]} layoffs`}
              </text>
            </g>
          )}
        </svg>
        {hover != null && (
          <div className="lc-tip" style={{ left: `${((L + hover * bw + bw / 2) / W) * 100}%` }}>
            <b>{monthLabel(rows[hover][0])}</b>
            <span>{fmt(rows[hover][1])} layoffs</span>
            <span>{fmt(rows[hover][2])} people</span>
          </div>
        )}
      </div>
      <p className="lc-note">Switch between the two views. Hover a bar for the month. 2025 onwards is shaded darker.</p>
    </figure>
  );
}

/* ── 2. Share of people by size of cut, per year ── */
export function SizeShift() {
  const [ref, seen] = useInViewOnce(0.3);
  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Share of everyone laid off, by size of the layoff they were part of</figcaption>
      <div className="ss-legend">
        <span><i style={{ background: "#ffe3de" }} />under 100</span>
        <span><i style={{ background: "#fab1a0" }} />100–999</span>
        <span><i style={{ background: CORAL }} />1,000 or more</span>
      </div>
      <ol className="ss-rows">
        {DATA.yearly.map((y, i) => (
          <li key={y.y} className="ss-row" style={{ "--d": `${i * 90}ms` }}>
            <span className="ss-y">{y.y}{y.y === 2026 && <em>to May</em>}{y.y === 2021 && <em>44 events</em>}</span>
            <span className="ss-bar">
              <span className="ss-seg" style={{ width: `${y.small}%`, background: "#ffe3de" }} />
              <span className="ss-seg" style={{ width: `${y.mid}%`, background: "#fab1a0" }} />
              <span className="ss-seg ss-seg--big" style={{ width: `${y.big}%`, background: CORAL }}><b>{Math.round(y.big)}%</b></span>
            </span>
          </li>
        ))}
      </ol>
      <p className="lc-note">2021 is a quiet year with only 44 recorded layoffs, so its bar is noisy.</p>
    </figure>
  );
}

/* ── 3. Industry slope chart: 2022–23 vs 2025–26 ── */
export function IndustrySlope() {
  const [ref, seen] = useInViewOnce(0.3);
  const [hover, setHover] = useState(null);
  const KEEP = ["Hardware", "Retail", "Consumer", "Finance", "Healthcare", "Food", "Transportation", "Crypto"];
  const rows = DATA.industry.filter((r) => KEEP.includes(r[0]));
  const W = 440, H = 400, X1 = 150, X2 = 290, T = 30, B = 14;
  const max = 22;
  const y = (v) => T + (H - T - B) * (1 - v / max);
  // nudge labels apart so they don't overlap, keeping them inside the chart
  const GAP = 17, LIMIT = H - B;
  const place = (vals) => {
    const items = vals.map((v, i) => ({ i, y: y(v) })).sort((a, b) => a.y - b.y);
    for (let k = 1; k < items.length; k++) if (items[k].y - items[k - 1].y < GAP) items[k].y = items[k - 1].y + GAP;
    if (items[items.length - 1].y > LIMIT) {
      items[items.length - 1].y = LIMIT;
      for (let k = items.length - 2; k >= 0; k--) if (items[k + 1].y - items[k].y < GAP) items[k].y = items[k + 1].y - GAP;
    }
    const out = []; items.forEach((it) => { out[it.i] = it.y; }); return out;
  };
  const ly = place(rows.map((r) => r[1]));
  const ry = place(rows.map((r) => r[2]));
  const color = (r) => (r[2] - r[1] > 3 ? CORAL : r[1] - r[2] > 3 ? "#0E9F9A" : "rgba(29,34,46,.35)");

  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Share of people laid off, by industry</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="sl" role="img" aria-label="Industry shares of people laid off, 2022–23 versus 2025–26" onMouseLeave={() => setHover(null)}>
        <text x={X1} y={14} textAnchor="middle" className="sl-h">2022–23</text>
        <text x={X2} y={14} textAnchor="middle" className="sl-h">2025–26</text>
        <line x1={X1} x2={X1} y1={T - 6} y2={H - B} stroke="rgba(29,34,46,.15)" />
        <line x1={X2} x2={X2} y1={T - 6} y2={H - B} stroke="rgba(29,34,46,.15)" />
        {rows.map((r, i) => {
          const c = color(r);
          const dim = hover != null && hover !== i;
          return (
            <g key={r[0]} onMouseEnter={() => setHover(i)} style={{ opacity: dim ? 0.18 : 1, transition: "opacity .2s" }}>
              <line className="sl-line" x1={X1} y1={y(r[1])} x2={X2} y2={y(r[2])} stroke={c} strokeWidth={c === "rgba(29,34,46,.35)" ? 1.6 : 3} style={{ transitionDelay: `${i * 50}ms` }} />
              <circle cx={X1} cy={y(r[1])} r="4.5" fill="#fff" stroke={INK} strokeWidth="1.6" />
              <circle cx={X2} cy={y(r[2])} r="4.5" fill={c === "rgba(29,34,46,.35)" ? "#fff" : c} stroke={INK} strokeWidth="1.6" />
              <text x={X1 - 12} y={ly[i] + 4} textAnchor="end" className="sl-t">{r[0]} <tspan className="sl-v">{r[1]}%</tspan></text>
              <text x={X2 + 12} y={ry[i] + 4} className="sl-t"><tspan className="sl-v">{r[2]}%</tspan> {r[0]}</text>
              <rect x={0} y={Math.min(y(r[1]), y(r[2])) - 8} width={W} height={Math.abs(y(r[1]) - y(r[2])) + 16} fill="transparent" />
            </g>
          );
        })}
      </svg>
      <p className="lc-note">Coral = gained share, teal = lost share. Hover a line to isolate it. Eight largest industries shown; "Other" is left out (see text).</p>
    </figure>
  );
}

/* ── 4. Missing headcounts by funding stage ── */
export function MissingByStage() {
  const [ref, seen] = useInViewOnce(0.3);
  return (
    <figure ref={ref} className={`lc ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Layoffs reported without a headcount, by company stage</figcaption>
      <ol className="mb-rows">
        {DATA.missing.map(([s, n, m], i) => (
          <li key={s} className={`mb-row ${s === "Seed" ? "is-hi" : ""}`} style={{ "--d": `${i * 70}ms`, "--w": `${m}%` }}>
            <span className="mb-s">{s}</span>
            <span className="mb-bar"><span /></span>
            <span className="mb-v">{Math.round(m)}%</span>
            <span className="mb-n">{fmt(n)} rows</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/* ── 5. India in numbers ── */
export function IndiaPanel() {
  const [ref, seen] = useInViewOnce(0.3);
  const I = DATA.india;
  const max = Math.max(...I.byyear.map((r) => r[1]));
  return (
    <figure ref={ref} className={`lc in ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">India, {fmt(I.events)} layoffs in the data</figcaption>
      <div className="in-grid">
        <div className="in-card"><b>{Math.round((I.blr / I.events) * 100)}%</b><span>headquartered in Bengaluru</span></div>
        <div className="in-card"><b>{I.postipo}%</b><span>at listed companies<br />(rest of the data: {I.postipo_rest}%)</span></div>
        <div className="in-card"><b>{I.shut}%</b><span>were full shutdowns<br />(rest of the data: {I.shut_rest}%)</span></div>
      </div>
      <div className="in-bars" aria-label="Indian layoffs per year">
        {I.byyear.map(([y, n], i) => (
          <div key={y} className="in-col" style={{ "--h": `${(n / max) * 100}%`, "--d": `${i * 80}ms` }}>
            <span className="in-n">{n}</span>
            <span className="in-b" />
            <span className="in-y">{y === 2026 ? "’26*" : `’${String(y).slice(2)}`}</span>
          </div>
        ))}
      </div>
      <p className="lc-note">Layoffs per year. *2026 is January to May.</p>
    </figure>
  );
}

/* ── Cover art for the blog index ── */
export function LayoffsCover() {
  const ys = DATA.yearly.filter((y) => y.y !== 2021);
  const maxE = Math.max(...ys.map((y) => y.events));
  const maxM = Math.max(...ys.map((y) => y.mean));
  const pts = ys.map((y, i) => [20 + i * 52, 150 - (y.mean / maxM) * 120]);
  return (
    <svg viewBox="0 0 300 175" className="lcov" role="img" aria-label="Layoff events fall while the average layoff grows">
      {ys.map((y, i) => (
        <g key={y.y}>
          <rect x={6 + i * 52} y={150 - (y.events / maxE) * 120} width="28" height={(y.events / maxE) * 120} rx="3" fill="#ffd6cf" stroke={INK} strokeWidth="1.6" />
          <text x={20 + i * 52} y="168" textAnchor="middle" className="lcov-t">{String(y.y).slice(2)}</text>
        </g>
      ))}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={CORAL} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill="#fff" stroke={INK} strokeWidth="1.8" />)}
      <text x="6" y="14" className="lcov-k"><tspan fill={CORAL}>━</tspan> avg size</text>
      <text x="6" y="30" className="lcov-k"><tspan fill="#f3a89c">■</tspan> # layoffs</text>
    </svg>
  );
}
