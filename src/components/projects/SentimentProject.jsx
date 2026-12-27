import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { M, sgn, fx, fmtInt, clamp, mix, useCompact } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar, Foot } from "./ui";
import ATLAS from "../../data/promotions_atlas.json";
import "../../styles/sentiment.css";

/* ─── Numbers from the working paper (v5, 29 Nov 2026) ─────────────── */
const BETA = -3.107, SE = 1.122, SD = 0.267, MEAN_AR = 2.11;

const RATINGS = [ // Table 11, Panel A, column 3 (firm + quarter FE)
  { k: "Work–life balance", b: -3.107, se: 1.122, g: "op" },
  { k: "Work satisfaction", b: -2.026, se: 0.954, g: "op" },
  { k: "Overall rating", b: -1.911, se: 1.199, g: "ref" },
  { k: "Skill development", b: -1.845, se: 1.151, g: "oth" },
  { k: "Company culture", b: -1.727, se: 1.159, g: "oth" },
  { k: "Job security", b: -1.121, se: 1.012, g: "rew" },
  { k: "Salary & benefits", b: -1.116, se: 1.099, g: "rew" },
  { k: "Promotions", b: -0.624, se: 0.978, g: "rew" },
];
const GCOL = { op: "#E5574F", rew: "#6c5ce7", oth: "#8a8f98", ref: "#1D222E" };
const GLAB = { op: "Operational", rew: "Reward", oth: "Other", ref: "Overall" };

const PORT = {
  ew5: { label: "Quintiles · equal-weighted", v: [3.31, 2.14, 1.29, 0.95, 1.15], spread: 2.16, t: 3.14, pos: 77 },
  vw5: { label: "Quintiles · value-weighted", v: [1.55, -0.20, 0.46, 0.49, 0.39], spread: 1.16, t: 1.19, pos: 52 },
  ew3: { label: "Terciles · equal-weighted", v: [3.02, 1.32, 1.00], spread: 2.03, t: 3.27, pos: 73 },
};

const SPECS = [ // Tables 5, 6, 7, 9 — main specification unless noted
  ["Main specification", -3.107, 1.122, "Main"],
  ["≥30 reviews in both quarters", -3.469, 1.405, "Measurement"],
  ["≥50 reviews in both quarters", -3.043, 1.563, "Measurement"],
  ["Shrinkage rating", -4.307, 1.449, "Measurement"],
  ["Weighted by √reviews", -3.472, 1.105, "Measurement"],
  ["Year-on-year change (seasonality)", -1.755, 1.049, "Measurement"],
  ["Ratings by review creation date", -3.128, 1.163, "Measurement"],
  ["Only never-edited reviews", -3.103, 1.096, "Measurement"],
  ["Returns winsorized 2.5/97.5", -2.773, 1.045, "Outliers & controls"],
  ["Returns winsorized 5/95", -2.407, 0.934, "Outliers & controls"],
  ["Returns trimmed 1/99", -2.388, 1.122, "Outliers & controls"],
  ["Controls lagged a further quarter", -3.328, 1.127, "Outliers & controls"],
  ["No controls", -2.692, 1.034, "Outliers & controls"],
  ["Current-year market cap", -3.042, 1.134, "Outliers & controls"],
  ["+ reversal, momentum, volatility, illiquidity", -2.903, 1.080, "Outliers & controls"],
  ["Quarterly market cap at t−1", -2.429, 1.025, "Outliers & controls"],
  ["Clustered by firm and quarter", -3.107, 0.986, "Inference"],
  ["Driscoll–Kraay errors", -3.107, 0.961, "Inference"],
  ["Fama–MacBeth", -2.893, 0.937, "Inference"],
  ["+ sector linear trends", -3.172, 1.126, "Industry & time"],
  ["+ sector quadratic trends", -3.270, 1.133, "Industry & time"],
  ["+ sector × fiscal-year FE", -3.198, 1.127, "Industry & time"],
  ["+ sector × quarter FE", -2.474, 1.115, "Industry & time"],
  ["Including the 11 audited firms", -3.256, 1.103, "Sample"],
  ["Excluding calendar 2020", -3.626, 1.261, "Sample"],
  ["Returns FY2020–FY2022", -2.883, 1.605, "Sample"],
  ["Returns FY2023–FY2025", -3.110, 1.547, "Sample"],
  ["Excluding financial firms", -2.697, 1.240, "Sample"],
  ["Excluding IT firms", -2.884, 1.146, "Sample"],
  ["Ex-ante density rule", -2.888, 1.298, "Sample"],
  ["Without six acquirers", -3.310, 1.127, "Sample"],
  ["188 firms · ≥15 reviews in 26/28 quarters", -3.119, 1.093, "Wider samples"],
  ["219 firms · ≥10 reviews", -2.435, 1.005, "Wider samples"],
  ["310 firms · ≥5 reviews", -1.552, 0.700, "Wider samples"],
  ["445 firms · unbalanced, ≥15 reviews", -2.804, 0.985, "Wider samples"],
  ["548 firms · unbalanced, ≥10 reviews", -1.890, 0.744, "Wider samples"],
].map(([label, b, se, cat]) => ({ label, b, se, cat }));
const CATCOL = { "Main": "#1D222E", "Measurement": "#E5574F", "Outliers & controls": "#e0a526", "Inference": "#0E9F9A", "Industry & time": "#6c5ce7", "Sample": "#3d7dd8", "Wider samples": "#8a8f98" };

/* ─── helpers ─────────────────────────────────────────────────────── */
const CREAM = "#FBF3E2", LOW = "#D2453D", HIGH = "#0E8F8A";
const NAT_ALL = ATLAS.cuts.all.nat.m;
function levelColor(m) { if (m == null) return null; const t = clamp((m - NAT_ALL) / 0.42, -1, 1); return t < 0 ? mix(CREAM, LOW, -t) : mix(CREAM, HIGH, t); }
function changeColor(c) { if (c == null) return null; return c <= 0 ? mix(CREAM, "#A82E27", clamp(-c / 0.7, 0, 1)) : mix(CREAM, HIGH, clamp(c / 0.3, 0, 1)); }

/* ─── 0 · hero ────────────────────────────────────────────────────── */
function Arrow({ up, color }) {
  return (
    <motion.g animate={{ rotate: up ? 0 : 180 }} transition={{ type: "spring", stiffness: 140, damping: 14 }} style={{ originX: 0.5, originY: 0.5 }}>
      <path d="M0,-30 L18,-6 L7,-6 L7,30 L-7,30 L-7,-6 L-18,-6 Z" fill={color} stroke="#1D222E" strokeWidth="2.5" strokeLinejoin="round" />
    </motion.g>
  );
}

function Hero() {
  const [c, setC] = useState("IN");
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setC(x => (x === "IN" ? "US" : "IN")), 3600); return () => clearInterval(id); }, [auto]);
  const IN = c === "IN";
  const pick = k => { setAuto(false); setC(k); };
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />Working paper · v5</span>
            <span>Empirical finance · India · FY2019–FY2025</span>
          </div>
          <h1 className="cs-h1">Crunch <span>Time</span></h1>
          <p className="cs-lede">When Indian employees say their <b>work-life balance got worse</b>, the stock <b>beats the market</b> next quarter. In the US it goes the other way.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> (corresponding) · Rohit Duwadi · Prakarsh Singh · Plaksha University</div>
        </div>
        <div className="cs-flip">
          <div className="cs-flip-tabs">
            <button className={!IN ? "on" : ""} onClick={() => pick("US")}>🇺🇸 United States</button>
            <button className={IN ? "on" : ""} onClick={() => pick("IN")}>🇮🇳 India</button>
          </div>
          <svg viewBox="0 0 340 170" className="cs-svg" role="img" aria-label={IN ? "India: work-life balance falls, next-quarter return rises" : "United States: ratings rise, returns rise"}>
            <rect x="8" y="10" width="150" height="150" rx="12" fill={IN ? "#FDE3DF" : "#DDF3F1"} stroke="rgba(29,34,46,.2)" />
            <rect x="182" y="10" width="150" height="150" rx="12" fill="#DDF3F1" stroke="rgba(29,34,46,.2)" />
            <g transform="translate(83,78)"><Arrow up={!IN} color={IN ? "#E5574F" : "#0E9F9A"} /></g>
            <g transform="translate(257,78)"><Arrow up color="#0E9F9A" /></g>
            <text x="83" y="142" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1D222E">{IN ? "Work-life balance" : "Employee rating"}</text>
            <text x="257" y="142" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1D222E">Next-quarter return</text>
            <text x="170" y="84" textAnchor="middle" fontSize="20" fontWeight="900" fill="#1D222E">→</text>
          </svg>
          <AnimatePresence mode="wait">
            <motion.div key={c} className="cs-flip-sub" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              {IN
                ? "AmbitionBox · 181 firms: the signal sits in work-life balance and work satisfaction, with a negative sign."
                : "Glassdoor (Green et al., 2019): better ratings of management and careers predict higher returns; work-life balance carries no signal."}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={895893} /></b><span>employee reviews</span></div>
        <div className="cs-stat"><b><CountUp to={181} /></b><span>listed firms</span></div>
        <div className="cs-stat"><b><CountUp to={4131} /></b><span>firm-quarters</span></div>
        <div className="cs-stat"><b><CountUp to={0.83} dec={2} prefix="+" suffix=" pp" /></b><span>per 1-SD fall in WLB</span></div>
      </div>
    </>
  );
}

/* ─── 1 · slider ──────────────────────────────────────────────────── */
function SignalSlider() {
  const [x, setX] = useState(-SD);
  const c = useCompact();
  const W = c ? 370 : 560, H = 300, L = c ? 40 : 48, R = 14, T = 16, B = 48, X0 = -0.8, X1 = 0.8, Y0 = -3.4, Y1 = 3.4;
  const sx = v => L + (v - X0) / (X1 - X0) * (W - L - R), sy = v => T + (Y1 - v) / (Y1 - Y0) * (H - T - B);
  const yhat = BETA * x, ci = 1.96 * SE * Math.abs(x);
  const band = [];
  for (let i = 0; i <= 40; i++) { const v = X0 + (X1 - X0) * i / 40; band.push([v, BETA * v + 1.96 * SE * Math.abs(v)]); }
  for (let i = 40; i >= 0; i--) { const v = X0 + (X1 - X0) * i / 40; band.push([v, BETA * v - 1.96 * SE * Math.abs(v)]); }
  const bandPath = "M" + band.map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join("L") + "Z";
  const pos = yhat >= 0;
  return (
    <section className="cs-sec" id="signal">
      <Head n="01" eyebrow="The signal" title="Drag the work-life balance change" cap="Each step is one quarter's change in a firm's average WLB rating. The line is the main estimate: firm and quarter fixed effects, five controls." />
      <Reveal>
        <div className="cs-grid2">
          <div className="cs-card">
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Predicted next-quarter excess return falls as the change in work-life balance rises; slope −3.11">
              <rect x={sx(-SD)} y={T} width={sx(SD) - sx(-SD)} height={H - T - B} fill="rgba(253,203,110,.22)" />
              <text x={sx(0)} y={T + 16} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.84)" fontWeight="600">{c ? "±1 SD" : "±1 SD, a typical quarter"}</text>
              {[-3, -2, -1, 0, 1, 2, 3].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.4)"} /><text x={L - 8} y={sy(v) + 4.5} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">{v > 0 ? "+" : v < 0 ? M : ""}{Math.abs(v)}</text></g>)}
              {[-0.8, -0.4, 0, 0.4, 0.8].map(v => <text key={v} x={sx(v)} y={H - 28} textAnchor={v === 0.8 ? "end" : v === -0.8 ? "start" : "middle"} fontSize="13" fill="rgba(29,34,46,.76)">{v > 0 ? "+" : v < 0 ? M : ""}{Math.abs(v).toFixed(1)}</text>)}
              <text x={W - R} y={H - 6} textAnchor="end" fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)">Change in rating last quarter, points →</text>
              <text x={10} y={T} fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)" transform={`rotate(-90 10 ${T})`} textAnchor="end">Excess return next quarter, pp</text>
              <clipPath id="cs-clip-sl"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
              <path d={bandPath} fill="rgba(229,87,79,.13)" clipPath="url(#cs-clip-sl)" />
              <line x1={sx(X0)} y1={sy(BETA * X0)} x2={sx(X1)} y2={sy(BETA * X1)} stroke="#1D222E" strokeWidth="2.6" strokeLinecap="round" />
              <line x1={sx(x)} x2={sx(x)} y1={sy(0)} y2={sy(yhat)} stroke={pos ? "#0E9F9A" : "#E5574F"} strokeWidth="2" strokeDasharray="4 3" />
              <line x1={sx(x)} x2={sx(x)} y1={sy(yhat - ci)} y2={sy(yhat + ci)} stroke={pos ? "#0E9F9A" : "#E5574F"} strokeWidth="5" strokeLinecap="round" opacity=".35" />
              <circle cx={sx(x)} cy={sy(yhat)} r="8" fill="#fdcb6e" stroke="#1D222E" strokeWidth="2.5" />
            </svg>
            <input className="cs-range" type="range" min={-0.8} max={0.8} step={0.01} value={x} onChange={e => setX(+e.target.value)} aria-label="Change in work-life balance rating" />
            <div className="cs-ticks"><span>← WLB worsens</span><span>WLB improves →</span></div>
            <div className="cs-chips" style={{ marginTop: 14 }}>
              {[["−1 SD", -SD], ["0", 0], ["+1 SD", SD], ["−0.5 pt", -0.5]].map(([l, v]) => <button key={l} className={`cs-chip ${Math.abs(x - v) < 0.005 ? "on" : ""}`} onClick={() => setX(v)}>{l}</button>)}
            </div>
          </div>
          <div className="cs-card cs-readout" style={{ background: pos ? "#F2FBF9" : "#FFF5F3" }}>
            <div className="cs-eyebrow">Predicted next-quarter excess return</div>
            <div className={`cs-big num ${pos ? "pos" : "neg"}`}>{sgn(yhat)}<span style={{ fontSize: ".45em" }}> pp</span></div>
            <div className="cs-kv">
              <span>Rating change</span><b>{sgn(x)} pts</b>
              <span>95% interval</span><b>{sgn(yhat - ci)} to {sgn(yhat + ci)}</b>
              <span>Share of average quarter</span><b>{Math.round(Math.abs(yhat) / MEAN_AR * 100)}% of {MEAN_AR}%</b>
              <span>Slope (β)</span><b>{fx(BETA)} · SE {SE} · p = 0.006</b>
            </div>
            <div className="cs-note">An association within firms, not a cause. Benchmark: Nifty 500.</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 2 · portfolios ──────────────────────────────────────────────── */
function Portfolios() {
  const [k, setK] = useState("ew5");
  const P = PORT[k], n = P.v.length;
  const c = useCompact();
  const W = c ? 380 : 620, H = 280, L = 40, B = 54, T = 24, Y0 = -0.5, Y1 = 3.8;
  const sy = v => T + (Y1 - v) / (Y1 - Y0) * (H - T - B);
  const bw = (W - L - 20) / n;
  return (
    <section className="cs-sec" id="portfolios">
      <Head n="02" eyebrow="Without the regression" title="Sort firms by last quarter's WLB change" cap="Average excess return next quarter, from the firms whose WLB fell most (left) to those where it rose most (right)."
        right={<Seg value={k} onChange={setK} options={[["ew5", "Quintiles"], ["ew3", "Terciles"], ["vw5", "Value-weighted"]]} />} />
      <Reveal>
        <div className="cs-grid2">
          <div className="cs-card">
            <div className="cs-scroll" style={{ "--minw": "100%" }}><svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`${P.label}: ${P.v.join(", ")} percent`}>
              {[0, 1, 2, 3].map(v => <g key={v}><line x1={L} x2={W - 10} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.45)"} /><text x={L - 8} y={sy(v) + 5} textAnchor="end" fontSize="13.5" fill="rgba(29,34,46,.76)">{v}%</text></g>)}
              {Array.from({ length: 5 }).map((_, i) => {
                const v = i < n ? P.v[i] : 0, x = L + 10 + i * bw, y = sy(Math.max(v, 0)), h = Math.abs(sy(v) - sy(0));
                const col = i === 0 ? "#E5574F" : i === n - 1 ? "#0E9F9A" : "#fdcb6e";
                return (
                  <motion.g key={i} animate={{ opacity: i < n ? 1 : 0 }}>
                    <motion.rect x={x} width={bw - 18} rx="6" fill={col} stroke="#1D222E" strokeWidth="2"
                      initial={false} animate={{ y: i < n ? y : sy(0), height: i < n ? Math.max(h, 1) : 0 }} transition={{ type: "spring", stiffness: 110, damping: 16 }} />
                    <motion.text x={x + (bw - 18) / 2} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1D222E"
                      initial={false} animate={{ y: v >= 0 ? y - 8 : sy(v) + 16 }}>{i < n ? `${v >= 0 ? "" : M}${Math.abs(v).toFixed(2)}` : ""}</motion.text>
                    <text x={x + (bw - 18) / 2} y={H - 28} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1D222E">{i < n ? `P${i + 1}` : ""}</text>
                    <text x={x + (bw - 18) / 2} y={H - 9} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{i === 0 ? "Largest fall" : i === n - 1 ? "Largest rise" : ""}</text>
                  </motion.g>
                );
              })}
            </svg></div>
          </div>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">{P.label}</div>
            <div className="cs-big num" style={{ color: P.t > 1.96 ? "#1D222E" : "rgba(29,34,46,.45)" }}>{sgn(P.spread)}%</div>
            <div style={{ font: "500 16px var(--sans)" }}>P1 − P{n} spread per quarter</div>
            <div className="cs-kv">
              <span>Newey–West t</span><b>{P.t.toFixed(2)}{P.t > 1.96 ? "  ✓ significant" : "  ✗ not significant"}</b>
              <span>Quarters with positive spread</span><b>{P.pos}%</b>
            </div>
            <div className="cs-note">{k === "vw5" ? "Weighting by market cap shrinks the spread, so the effect lives in the smaller firms of a large-firm sample." : "About the size of the US Glassdoor spread (≈2.5% a quarter), with the opposite sign."}</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 3 · which rating ────────────────────────────────────────────── */
function RatingsForest({ onPromotions }) {
  const [hov, setHov] = useState(null);
  const compact = useCompact();
  const W = compact ? 360 : 900, RH = compact ? 54 : 42, T = compact ? 36 : 34, L = compact ? 14 : 200, R = compact ? 54 : 90, X0 = -6, X1 = 2;
  const H = T + RATINGS.length * RH + 32, fs = compact ? 15 : 15.5;
  const sx = v => L + (v - X0) / (X1 - X0) * (W - L - R);
  return (
    <section className="cs-sec" id="ratings">
      <Head n="03" eyebrow="Composition" title="Only how people experience their workload matters" cap="Eight ratings, one regression each. Bars are 95% intervals; those crossing zero carry no signal." />
      <Reveal>
        <div className="cs-card">
          <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Coefficients for eight ratings; only work-life balance and work satisfaction exclude zero">
            {[-6, -4, -2, 0, 2].map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={T - 8} y2={H - 26} stroke={v ? "rgba(29,34,46,.08)" : "rgba(29,34,46,.5)"} strokeDasharray={v ? "" : "4 3"} /><text x={sx(v)} y={H - 8} textAnchor="middle" fontSize={13} fill="rgba(29,34,46,.76)">{v > 0 ? "+" : v < 0 ? M : ""}{Math.abs(v)}</text></g>)}
            <text x={sx(-6)} y={14} fontSize={13.5} fontWeight="500" fill="rgba(29,34,46,.84)">← Fall in rating predicts higher return</text>
            {RATINGS.map((r, i) => {
              const y0 = T + i * RH, y = compact ? y0 + RH - 16 : y0 + RH / 2, lo = r.b - 1.96 * r.se, hi = r.b + 1.96 * r.se, sig = hi < 0, on = hov === i, promo = r.k === "Promotions";
              return (
                <g key={r.k} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} style={{ cursor: promo ? "pointer" : "default" }} onClick={promo ? onPromotions : undefined}>
                  <rect x={0} y={y0 + 2} width={W} height={RH - 4} rx="6" fill={on || promo ? (promo ? "rgba(108,92,231,.08)" : "rgba(253,203,110,.25)") : "transparent"} />
                  {compact
                    ? <text className="sans" x={L} y={y0 + 18} fontSize={fs} fontWeight={sig ? 700 : 500} fill="#1D222E">{r.k}{promo ? "  · see map ↓" : ""}</text>
                    : <text className="sans" x={L - 16} y={y + 5} textAnchor="end" fontSize={fs} fontWeight={sig ? 700 : 500} fill="#1D222E">{r.k}</text>}
                  <motion.line y1={y} y2={y} stroke={GCOL[r.g]} strokeWidth="5" strokeLinecap="round" opacity={sig ? 0.9 : 0.35}
                    initial={{ x1: sx(r.b), x2: sx(r.b) }} whileInView={{ x1: sx(lo), x2: sx(hi) }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.06 }} />
                  <circle cx={sx(r.b)} cy={y} r={sig ? 7 : 5.5} fill={sig ? GCOL[r.g] : "#fff"} stroke={GCOL[r.g]} strokeWidth="2.5" />
                  <text x={W - R + 10} y={y + 5} fontSize={14.5} fontWeight="700" fill={sig ? "#1D222E" : "rgba(29,34,46,.76)"}>{on ? `${sgn(r.b * SD)}pp` : fx(r.b)}</text>
                  {promo && !compact && <text x={14} y={y + 4} fontSize="13" fontWeight="700" fill="#5443c9">See map ↓</text>}
                </g>
              );
            })}
          </svg>
          <div className="cs-chips" style={{ marginTop: 6 }}>
            {Object.entries(GLAB).map(([g, l]) => <span key={g} className="cs-chip" style={{ borderColor: GCOL[g], color: GCOL[g], cursor: "default" }}>● {l}</span>)}
          </div>
          <div className="cs-note">Hover a row for the effect per standard deviation. Entered together, work-life balance is the only rating that survives (−4.97). Romano–Wolf p = 0.026 across the eight tests.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 4 · promotions atlas ────────────────────────────────────────── */
const CUTS = [["all", "Everyone"], ["strict", "Strict timings"], ["flex", "Flexible timings"], ["techco", "Tech companies"], ["nontechco", "Non-tech companies"]];
const HALVES = ATLAS.halves, BL = ATLAS.before_last, START = 1;
const shortHalf = h => h.replace("Jul 2026 (1 month)", "Jul 2026");

function Sparkline({ nat, st, cur }) {
  const W = useCompact() ? 350 : 420, H = 160, L = 34, R = 14, T = 16, B = 28;
  const pts = [...nat, ...(st || [])].filter((p, i) => p && (i % HALVES.length) >= START).map(p => p[0]);
  const lo = Math.floor((Math.min(...pts) - 0.05) * 10) / 10, hi = Math.ceil((Math.max(...pts) + 0.05) * 10) / 10;
  const sx = i => L + (i - START) / (HALVES.length - 1 - START) * (W - L - R), sy = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const line = s => { let d = "", pen = false; s.forEach((p, i) => { if (i < START || !p || p[1] < 100) { pen = false; return; } d += (pen ? "L" : "M") + sx(i).toFixed(1) + "," + sy(p[0]).toFixed(1); pen = true; }); return d; };
  const ticks = []; for (let v = lo; v <= hi + 1e-9; v += (hi - lo) > 0.8 ? 0.2 : 0.1) ticks.push(+v.toFixed(2));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Half-yearly promotions rating">
      <rect x={sx(BL + 0.5)} y={T} width={W - R - sx(BL + 0.5)} height={H - T - B} fill="rgba(229,87,79,.06)" />
      <line x1={sx(BL + 0.5)} x2={sx(BL + 0.5)} y1={T - 4} y2={H - B} stroke="#E5574F" strokeDasharray="3 3" strokeWidth="1.5" />
      <text x={sx(BL + 0.5) + 4} y={T + 6} fontSize="12.5" fontWeight="700" fill="#b8372f">Jul 2022</text>
      {ticks.map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="rgba(29,34,46,.07)" /><text x={L - 6} y={sy(v) + 4} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v.toFixed(1)}</text></g>)}
      {[2018, 2020, 2022, 2024, 2026].map(y => { const i = HALVES.findIndex(h => h.includes(String(y))); return <text key={y} x={sx(i)} y={H - 8} textAnchor="middle" fontSize="12.5" fill="rgba(29,34,46,.76)">{y}</text>; })}
      <path d={line(nat)} fill="none" stroke="#1D222E" strokeWidth="2.2" strokeDasharray={st ? "5 3" : ""} />
      {st && <path d={line(st)} fill="none" stroke="#6c5ce7" strokeWidth="2.6" />}
      {cur != null && <line x1={sx(cur)} x2={sx(cur)} y1={T} y2={H - B} stroke="#fdcb6e" strokeWidth="6" opacity=".7" />}
    </svg>
  );
}

function PromotionsAtlas({ atlasRef }) {
  const [mode, setMode] = useState("level");
  const [cut, setCut] = useState("all");
  const [sel, setSel] = useState(null);
  const [tip, setTip] = useState(null);
  const [h, setH] = useState(BL);
  const [playing, setPlaying] = useState(false);
  const [showCities, setShowCities] = useState(false);
  const wrapRef = useRef(null);
  const C = ATLAS.cuts[cut], G = ATLAS.geo;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setH(x => { if (x >= HALVES.length - 1) { setPlaying(false); return x; } return x + 1; }), 650);
    return () => clearInterval(id);
  }, [playing]);

  const valueOf = id => {
    const r = C.states[id]; if (!r) return null;
    if (mode === "level") return r.n >= 30 ? r.m : null;
    if (mode === "change") return r.ch ?? null;
    const p = r.s?.[h]; return p && p[1] >= 100 ? p[0] : null;
  };
  const colorOf = v => v == null ? "#E6E1D6" : mode === "change" ? changeColor(v) : levelColor(v);
  const natVal = mode === "level" ? C.nat.m : mode === "change" ? C.nat.ch : C.nat.series[h]?.[0];

  const ranked = useMemo(() => Object.entries(C.states)
    .map(([id, r]) => ({ id, r, v: mode === "level" ? (r.n >= 300 ? r.m : null) : mode === "change" ? (r.nb >= 300 && r.na >= 300 ? r.ch : null) : (r.s?.[h]?.[1] >= 300 ? r.s[h][0] : null) }))
    .filter(x => x.v != null).sort((a, b) => b.v - a.v), [C, mode, h]);

  const insights = useMemo(() => {
    const a = ATLAS.cuts.all.states;
    const elig = Object.values(a).filter(r => r.nb >= 300 && r.na >= 300);
    return { fell: elig.filter(r => r.ch < 0).length, tot: elig.length, tech: ATLAS.cuts.techco.nat.ch, non: ATLAS.cuts.nontechco.nat.ch, strict: ATLAS.cuts.strict.nat.m, flex: ATLAS.cuts.flex.nat.m };
  }, []);

  const depts = useMemo(() => Object.entries(ATLAS.cuts).filter(([k]) => k.startsWith("d:")).map(([k, v]) => ({ k, label: v.label, m: v.nat.m, ch: v.nat.ch })).sort((a, b) => a.m - b.m), []);
  const selRec = sel ? C.states[sel] : null;
  const fmtVal = v => v == null ? "–" : mode === "change" ? sgn(v) : v.toFixed(2);

  const onMove = (e, id) => {
    const b = wrapRef.current.getBoundingClientRect();
    setTip({ id, x: e.clientX - b.left, y: e.clientY - b.top });
  };
  const legendBar = mode === "change"
    ? `linear-gradient(90deg, ${changeColor(-0.7)}, ${changeColor(-0.35)}, ${changeColor(0)})`
    : `linear-gradient(90deg, ${levelColor(NAT_ALL - 0.42)}, ${levelColor(NAT_ALL)}, ${levelColor(NAT_ALL + 0.42)})`;

  return (
    <section className="cs-sec" id="atlas" ref={atlasRef}>
      <Head n="04" eyebrow="Promotions atlas · beyond the panel" title="Promotions carry no stock signal, yet they fell all over India"
        cap={`Promotions / appraisal ratings by reviewer location: ${fmtInt(ATLAS.cuts.all.nat.n)} rated reviews of ${fmtInt(ATLAS.n_companies)} employers, ${ATLAS.window}. Press play to watch mid-2022.`} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-ctrl">
            <div><label>View</label><br /><Seg value={mode} onChange={m => { setMode(m); setPlaying(false); }} options={[["level", "Average"], ["change", "Change after Jun 2022"], ["time", "Time-lapse"]]} /></div>
            <div style={{ flex: 1, minWidth: 260 }}><label>Reviewers</label>
              <div className="cs-chips" style={{ marginTop: 4 }}>
                {CUTS.map(([k, l]) => <button key={k} className={`cs-chip ${cut === k ? "on" : ""}`} onClick={() => setCut(k)}>{l}</button>)}
                {cut.startsWith("d:") && <button className="cs-chip on" onClick={() => setCut("all")}>{C.label} ✕</button>}
              </div>
            </div>
          </div>
          <div className="cs-atlas">
            <div className="cs-map-wrap" ref={wrapRef} onMouseLeave={() => setTip(null)}>
              <svg viewBox={`0 0 ${G.w} ${G.h}`} className="cs-svg cs-map" role="img" aria-label="Map of India coloured by promotions rating">
                <path d={G.outline} fill="none" stroke="#1D222E" strokeWidth="2.2" />
                {G.states.map(s => (
                  <path key={s.id} d={s.d} className={`st ${sel === s.id ? "sel" : ""}`} fill={colorOf(valueOf(s.id))}
                    onMouseMove={e => onMove(e, s.id)} onClick={() => setSel(sel === s.id ? null : s.id)} />
                ))}
                {showCities && ATLAS.cities.slice(0, 40).map(c => (
                  <circle key={c.name} cx={c.x} cy={c.y} r={clamp(Math.sqrt(c.n) / 28, 2.2, 14)} fill={levelColor(c.m)} stroke="#1D222E" strokeWidth="1.4" opacity=".95" pointerEvents="none" />
                ))}
                {showCities && ATLAS.cities.slice(0, 6).map(c => <text key={c.name + "l"} x={c.x + (c.name === "Bengaluru" ? -16 : 14)} textAnchor={c.name === "Bengaluru" ? "end" : "start"} y={c.y + 5} fontSize="19" fontWeight="700" fill="#1D222E" pointerEvents="none" paintOrder="stroke" stroke="#fff" strokeWidth="4">{c.name} {c.m.toFixed(2)}</text>)}
              </svg>
              {tip && (() => {
                const r = C.states[tip.id], v = valueOf(tip.id);
                return <div className="cs-tip" style={{ left: tip.x, top: tip.y }}><b>{tip.id}</b>{fmtVal(v)} <span>{r ? `· ${fmtInt(mode === "time" ? (r.s?.[h]?.[1] || 0) : r.n)} reviews` : "· no data"}</span></div>;
              })()}
              <div className="cs-legend">
                <span>{mode === "change" ? "−0.70" : (NAT_ALL - 0.42).toFixed(2)}</span><div className="bar" style={{ background: legendBar }} /><span>{mode === "change" ? "0" : (NAT_ALL + 0.42).toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, gap: 10, flexWrap: "wrap" }}>
                <span className="cs-note" style={{ margin: 0 }}>{mode === "change" ? "Mean after Jun 2022 minus mean before." : `Centre = all-India average ${NAT_ALL.toFixed(2)} (1–5).`} Grey = too few reviews.</span>
                <button className={`cs-chip ${showCities ? "on" : ""}`} onClick={() => setShowCities(v => !v)}>● Top 40 cities</button>
              </div>
            </div>
            <div>
              {mode === "time" && (
                <div className="cs-play">
                  <button onClick={() => { if (h >= HALVES.length - 1) setH(START); setPlaying(p => !p); }} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
                  <input type="range" min={START} max={HALVES.length - 1} value={h} onChange={e => { setPlaying(false); setH(+e.target.value); }} aria-label="Half-year" />
                  <span className="when" style={{ color: h > BL ? "#E5574F" : "#1D222E" }}>{shortHalf(HALVES[h])}</span>
                </div>
              )}
              <div style={{ marginTop: mode === "time" ? 14 : 0 }}>
                <div className="cs-eyebrow">{sel ? "Selected state" : "All India"}{cut !== "all" ? ` · ${C.label}` : ""}</div>
                <div className="cs-state-title">{sel || "India"} <span className="num" style={{ color: "#6c5ce7" }}>{fmtVal(sel ? valueOf(sel) : natVal)}</span></div>
                <div className="cs-state-sub">{sel && selRec ? `${fmtInt(selRec.n)} reviews · avg ${selRec.m.toFixed(2)}${selRec.ch != null ? ` · change ${sgn(selRec.ch)}` : ""}` : `${fmtInt(C.nat.n)} reviews · avg ${C.nat.m.toFixed(2)}${C.nat.ch != null ? ` · change ${sgn(C.nat.ch)}` : ""}`}</div>
                <Sparkline nat={C.nat.series} st={sel && selRec ? selRec.s : null} cur={mode === "time" ? h : null} />
                <div className="cs-note" style={{ marginTop: 0 }}>{sel ? "Purple = state · dashed = India." : "Click a state to compare it with India."}</div>
              </div>
              <div className="cs-eyebrow" style={{ marginTop: 10 }}>Ranking · states with 300+ reviews</div>
              <div className="cs-rank">
                {ranked.map((x, i) => {
                  const vs = ranked.map(r => r.v), lo = Math.min(...vs) - 0.08, hi = Math.max(...vs), w = clamp((x.v - lo) / (hi - lo || 1), 0.04, 1) * 100;
                  return (
                    <button key={x.id} className={sel === x.id ? "on" : ""} onClick={() => setSel(sel === x.id ? null : x.id)}>
                      <span className="rk">{i + 1}</span><span>{x.id}</span>
                      <span className="bk" style={{ width: `${w}%`, background: colorOf(x.v), border: "1.5px solid #1D222E" }} />
                      <span className="v">{fmtVal(x.v)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          <div className="cs-ins"><b className="num">{insights.fell} / {insights.tot}</b><span>states with 300+ reviews either side of mid-2022 saw promotions ratings fall</span></div>
          <div className="cs-ins"><b className="num" style={{ color: "#E5574F" }}>{sgn(insights.tech)} vs {sgn(insights.non)}</b><span>change at tech companies vs non-tech companies</span></div>
          <div className="cs-ins"><b className="num">{insights.strict.toFixed(2)} vs {insights.flex.toFixed(2)}</b><span>average for strict vs flexible work timings</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="cs-card soft" style={{ marginTop: 16 }}>
          <div className="cs-sec-head" style={{ marginBottom: 8 }}>
            <div><div className="cs-eyebrow">By department · click to map it</div></div>
            <span className="cs-note" style={{ margin: 0 }}>All-India average promotions rating, 1–5</span>
          </div>
          <div className="cs-dept">
            {depts.map(d => {
              const w = clamp((d.m - 2.75) / (3.55 - 2.75), 0.04, 1) * 100;
              return (
                <button key={d.k} className={cut === d.k ? "on" : ""} onClick={() => setCut(cut === d.k ? "all" : d.k)}>
                  <span>{d.label}</span>
                  <span className="trk"><span className="fill" style={{ width: `${w}%`, background: levelColor(d.m), borderRight: "2px solid #1D222E" }} /></span>
                  <span className="v">{d.m.toFixed(2)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>
      <div className="cs-note">Descriptive only: this map uses all employers in the scrape, not just the 181-firm panel, and does not explain the 2022 break. {ATLAS.map_source}</div>
    </section>
  );
}

/* ─── 5 · robustness spec curve ───────────────────────────────────── */
function SpecCurve() {
  const [hov, setHov] = useState(0);
  const [cat, setCat] = useState(null);
  const S = useMemo(() => [...SPECS].sort((a, b) => a.b - b.b), []);
  const W = 760, H = 270, L = 36, R = 10, T = 14, B = 20, Y0 = -7.5, Y1 = 1.5;
  const sx = i => L + (i + 0.5) / S.length * (W - L - R), sy = v => T + (Y1 - v) / (Y1 - Y0) * (H - T - B);
  const sig = SPECS.filter(s => s.b + 1.96 * s.se < 0).length, neg = SPECS.filter(s => s.b < 0).length;
  const cur = S[hov] || S[0];
  return (
    <section className="cs-sec" id="robust">
      <Head n="05" eyebrow="Robustness" title={`${SPECS.length} ways to break it`} cap="Every alternative choice in the paper, sorted by estimate. Hover a dot to see what changed."
        right={<div><div className="cs-big num" style={{ fontSize: 38 }}>{neg}/{SPECS.length}</div><div style={{ font: "400 15.5px var(--sans)", color: "var(--ink2)", marginTop: 2 }}>negative, {sig} significant at 5%</div></div>} />
      <Reveal>
        <div className="cs-card">
          <div style={{ minHeight: 42, display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <span style={{ font: "700 19px var(--sans)" }}>{cur.label}</span>
            <span className="num" style={{ font: "600 16px var(--sans)", color: "var(--ink2)" }}>β = {fx(cur.b)} [{fx(cur.b - 1.96 * cur.se)}, {fx(cur.b + 1.96 * cur.se)}]</span>
            <span className="cs-note" style={{ margin: 0 }}>{cur.cat}</span>
          </div>
          <div className="cs-scroll" style={{ "--minw": "700px" }}><svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Specification curve of robustness estimates, all negative" onMouseLeave={() => setHov(S.findIndex(s => s.cat === "Main"))}>
            {[-6, -4, -2, 0].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.5)"} strokeDasharray={v ? "" : "4 3"} /><text x={L - 8} y={sy(v) + 4} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v ? M + Math.abs(v) : 0}</text></g>)}
            <line x1={L} x2={W - R} y1={sy(BETA)} y2={sy(BETA)} stroke="#fdcb6e" strokeWidth="2" strokeDasharray="6 4" />
            {S.map((s, i) => {
              const dim = cat && s.cat !== cat && s.cat !== "Main", on = hov === i, col = CATCOL[s.cat];
              return (
                <g key={s.label} opacity={dim ? 0.15 : 1} onMouseEnter={() => setHov(i)} style={{ cursor: "pointer" }}>
                  <rect x={sx(i) - 9} y={T} width={18} height={H - T - B} fill={on ? "rgba(253,203,110,.25)" : "transparent"} />
                  <motion.line x1={sx(i)} x2={sx(i)} stroke={col} strokeWidth={on ? 4 : 2.5} strokeLinecap="round" opacity=".55"
                    initial={{ y1: sy(s.b), y2: sy(s.b) }} whileInView={{ y1: sy(s.b - 1.96 * s.se), y2: sy(s.b + 1.96 * s.se) }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.018 }} />
                  <circle cx={sx(i)} cy={sy(s.b)} r={s.cat === "Main" ? 7 : on ? 6 : 4.5} fill={s.cat === "Main" ? "#fdcb6e" : col} stroke="#1D222E" strokeWidth={s.cat === "Main" ? 2.5 : 1.2} />
                </g>
              );
            })}
          </svg></div>
          <div className="cs-scroll-hint">swipe chart →</div>
          <div className="cs-chips" style={{ marginTop: 8 }}>
            {Object.keys(CATCOL).filter(c => c !== "Main").map(c => <button key={c} className={`cs-chip ${cat === c ? "on" : ""}`} style={{ color: CATCOL[c] }} onClick={() => setCat(cat === c ? null : c)}>● <span style={{ color: "#1D222E" }}>{c}</span></button>)}
          </div>
          <div className="cs-grid2 even" style={{ marginTop: 18 }}>
            <PlaceboStrip />
            <div className="cs-card soft" style={{ padding: "20px 22px" }}>
              <div className="cs-eyebrow">Multiple testing · 8 ratings</div>
              {[["Unadjusted", 0.006], ["Bonferroni / Holm", 0.045], ["Romano–Wolf", 0.026], ["Permutation (2,000)", 0.004]].map(([l, p]) => (
                <div key={l} style={{ display: "grid", gridTemplateColumns: "1fr minmax(60px, 120px) 48px", gap: 12, alignItems: "center", marginTop: 12, font: "400 15.5px var(--sans)" }}>
                  <span>{l}</span>
                  <span style={{ height: 10, background: "rgba(29,34,46,.06)", borderRadius: 5, position: "relative" }}>
                    <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p / 0.05 * 100}%`, background: "#0E9F9A", borderRadius: 5 }} />
                  </span>
                  <b className="num" style={{ font: "600 15.5px var(--sans)", textAlign: "right" }}>{p.toFixed(3)}</b>
                </div>
              ))}
              <div className="cs-note">Bar length relative to the 0.05 threshold.</div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function PlaceboStrip() {
  const W = useCompact() ? 300 : 360, H = 124, L = 14, R = 14, X0 = -4, X1 = 3;
  const sx = v => L + (v - X0) / (X1 - X0) * (W - L - R);
  return (
    <div className="cs-card soft" style={{ padding: "20px 22px" }}>
      <div className="cs-eyebrow">Placebo · 1,101 reshuffles of reviews</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="95% of placebo estimates lie between −2.28 and 2.30; the real estimate is −3.11">
        <rect x={sx(-2.28)} y={34} width={sx(2.30) - sx(-2.28)} height={30} rx="8" fill="rgba(29,34,46,.08)" stroke="rgba(29,34,46,.3)" strokeDasharray="4 3" />
        <line x1={sx(-0.03)} x2={sx(-0.03)} y1={30} y2={68} stroke="#1D222E" strokeWidth="2" />
        <text x={sx(0)} y={24} textAnchor="middle" fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)">95% of placebos: {M}2.28 to +2.30</text>
        <motion.g initial={{ x: sx(0) - sx(BETA) }} whileInView={{ x: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 60, damping: 12 }}>
          <circle cx={sx(BETA)} cy={49} r="9" fill="#fdcb6e" stroke="#1D222E" strokeWidth="2.5" />
          <text x={sx(BETA)} y={86} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1D222E">Real {M}3.11</text>
        </motion.g>
        {[-4, -2, 0, 2].map(v => <text key={v} x={sx(v)} y={H - 6} textAnchor="middle" fontSize="12.5" fill="rgba(29,34,46,.76)">{v ? (v < 0 ? M : "+") + Math.abs(v) : 0}</text>)}
      </svg>
      <div className="cs-note" style={{ marginTop: 0 }}>Only 0.6% of shuffles get as far as the real estimate.</div>
    </div>
  );
}

/* ─── 6 · horizon & pre-registration ──────────────────────────────── */
function Bars({ rows, Y0 = -6, Y1 = 4.5, H = 244, aria }) {
  const W = 360, L = 32, B = 46, T = 16;
  const bw = (W - L - 10) / rows.length;
  const sy = v => T + (Y1 - v) / (Y1 - Y0) * (H - T - B);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={aria}>
      {[-6, -4, -2, 0, 2, 4].filter(v => v >= Y0 && v <= Y1).map(v => <g key={v}><line x1={L} x2={W - 6} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.5)"} /><text x={L - 6} y={sy(v) + 4} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v ? (v < 0 ? M : "+") + Math.abs(v) : 0}</text></g>)}
      {rows.map((r, i) => {
        const cx = L + 6 + i * bw + bw / 2, sig = r.se != null && (r.b + 1.96 * r.se < 0 || r.b - 1.96 * r.se > 0);
        return (
          <g key={r.l}>
            <motion.rect x={cx - bw * 0.3} width={bw * 0.6} rx="5" fill={r.col || (sig ? "#E5574F" : "#E6E1D6")} stroke="#1D222E" strokeWidth="2"
              initial={{ y: sy(0), height: 0 }} whileInView={{ y: sy(Math.max(r.b, 0)), height: Math.abs(sy(r.b) - sy(0)) }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.1 }} />
            {r.se != null && <line x1={cx} x2={cx} y1={sy(clamp(r.b - 1.96 * r.se, Y0, Y1))} y2={sy(clamp(r.b + 1.96 * r.se, Y0, Y1))} stroke="#1D222E" strokeWidth="1.6" />}
            {r.se != null && r.b - 1.96 * r.se < Y0 && <text x={cx} y={sy(Y0) + 2} textAnchor="middle" fontSize="9" fill="#1D222E">▼</text>}
            <text x={cx} y={r.b < 0 ? sy(0) - 7 : sy(0) + 15} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1D222E" stroke="#fff" strokeWidth="5" paintOrder="stroke">{fx(r.b)}</text>
            <text x={cx} y={H - 25} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1D222E">{r.l}</text>
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="12" fill="rgba(29,34,46,.76)">{r.s || ""}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Horizon() {
  return (
    <section className="cs-sec" id="time">
      <Head n="06" eyebrow="Timing" title="One quarter, then it's over. And it held after we stopped looking" cap="Left: the same rating change against returns one to four quarters out. Right: a test plan time-stamped before any return after March 2025 was downloaded." />
      <Reveal>
        <div className="cs-grid2 even">
          <div className="cs-card">
            <div className="cs-eyebrow">Return horizon · β on ΔWLB(t−1)</div>
            <Bars aria="Coefficient −3.11 at quarter t, then not significant" rows={[
              { l: "t", b: -3.11, se: 1.12, s: "next qtr" }, { l: "t+1", b: 2.09, se: 1.09, s: "autocorrelation*" }, { l: "t+2", b: -1.47, se: 1.05 }, { l: "t+3", b: -0.17, se: 1.29 }]} />
            <div className="cs-note">*Rating changes are negatively autocorrelated (−0.47); controlling for the next change, t+1 falls to 0.63 (p = 0.56). No fundamentals respond.</div>
          </div>
          <div className="cs-card" style={{ overflow: "hidden" }}>
            <motion.div initial={{ scale: 1.6, rotate: -18, opacity: 0 }} whileInView={{ scale: 1, rotate: -8, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 11, delay: 0.3 }}
              style={{ position: "absolute", right: 22, top: 58, border: "2.5px solid #0a7d79", color: "#0a6460", borderRadius: 8, padding: "3px 11px", font: "700 14.5px var(--sans)", background: "rgba(255,255,255,.92)" }}>
              Pre-registered ✓ passed
            </motion.div>
            <div className="cs-eyebrow">Out-of-sample · original 181 firms</div>
            <Bars aria="In-sample −2.58, out-of-sample −2.37, pooled −2.56" rows={[
              { l: "In-sample", b: -2.58, se: 1.03, s: "to Mar 2025", col: "#fdcb6e" }, { l: "New 5 qtrs", b: -2.37, se: 2.73, s: "Apr 25–Jun 26", col: "#fdcb6e" }, { l: "Pooled", b: -2.56, se: 0.98, s: "p = 0.009", col: "#0E9F9A" }, { l: "6 qtrs", b: -2.08, s: "+Jul–Sep 26", col: "#E6E1D6" }]} />
            <div className="cs-note">The new quarters alone are imprecise (power ≈ 25–30%); they confirm sign and size, not significance.</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 7 · mechanisms ──────────────────────────────────────────────── */
const BUSY = [["Analysts' revenue forecast", "↑ raise", "↓ cut", "x", "p = .003"], ["Analysts' EPS forecast", "↑ raise", "↓ cut", "x", "p = .014"], ["Revenue surprise", "↑", "— none", "z", "p = .42"], ["Revenue growth", "↑", "— none", "z", "p = .38"], ["Headcount growth", "↑", "— none", "z", "p = .21"]];
const SQUEEZE = [["SG&A / sales", "↓ fall", "— none", "z", "p = .60"], ["Effect in shrinking firms", "stronger", "weaker", "x", "−1.69 vs −3.01"], ["Effect in low-margin firms", "stronger", "weaker", "x", "−1.30 vs −3.67"]];
function TestCard({ title, sub, rows, delay }) {
  return (
    <Reveal delay={delay}>
      <div className="cs-card" style={{ height: "100%" }}>
        <div style={{ font: "700 22px var(--sans)", margin: "0 0 4px" }}>{title}</div>
        <div className="cs-note" style={{ marginTop: 0, marginBottom: 18 }}>{sub}</div>
        <div className="cs-test-h"><span>After WLB falls…</span><span>Story needs</span><span>We see</span></div>
        {rows.map(([l, e, o, k, p], i) => (
          <motion.div key={l} className="cs-test" initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: delay + i * 0.08 }}>
            <span>{l}<br /><span style={{ font: "400 14px var(--sans)", color: "var(--ink3)" }}>{p}</span></span>
            <span className="exp">{e}</span><span className={`obs ${k}`}>{o}</span>
          </motion.div>
        ))}
        <div className="cs-verdict">✗ Rejected</div>
      </div>
    </Reveal>
  );
}
function Mechanisms() {
  return (
    <section className="cs-sec" id="why">
      <Head n="07" eyebrow="Why?" title="The two obvious stories fail their own tests" cap="If falling WLB meant a firm had won new work, analysts and results should show it. If it meant cost-cutting, overheads should fall." />
      <div className="cs-mech">
        <TestCard title="“Busy firm”" sub="Staff are stretched because demand is up." rows={BUSY} delay={0} />
        <TestCard title="“Squeeze”" sub="Firms cut staff costs; margins improve later." rows={SQUEEZE} delay={0.1} />
      </div>
      <Reveal delay={0.1}>
        <div className="cs-card soft" style={{ marginTop: 16, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ font: "800 32px var(--sans)" }}>?</span>
          <span style={{ font: "400 17px/1.55 var(--sans)", color: "var(--ink2)", flex: 1, minWidth: 240 }}>
            <b style={{ color: "#1D222E" }}>Still open.</b> The effect is short-lived and strongest in smaller, hard-to-short stocks after optimistic markets, which fits temporary mispricing. None of those differences is significant at 5%.
          </span>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 8 · data pipeline ───────────────────────────────────────────── */
function Pipeline() {
  const rows = [[1833, "Listed firms matched to an AmbitionBox page"], [212, "≥15 reviews in ≥26 of 28 quarters"], [192, "Complete price history and Refinitiv ID"], [181, "Manual audit removes 11 mismatched pages"]];
  return (
    <section className="cs-sec" id="data">
      <Head n="08" eyebrow="Build" title="1.72 million scraped reviews down to one clean panel" cap="Reviews assigned to Indian fiscal quarters and matched to Refinitiv financials and Yahoo Finance prices." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-funnel">
            {rows.map(([n, l], i) => (
              <div key={n} className="cs-fun-row">
                <motion.div className="cs-fun-bar num" initial={{ width: 0 }} whileInView={{ width: `${Math.max(n / 1833 * 100, 9)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}>{fmtInt(n)}</motion.div>
                <span>{l}</span>
              </div>
            ))}
            <div className="cs-fun-row">
              <div style={{ font: "700 17px/1.4 var(--sans)" }}>→ 181 firms × 28 quarters = 5,068 · <span style={{ color: "#E5574F" }}>4,131</span> in the estimation sample</div>
              <span>Change formed, next-quarter return matched, all controls present</span>
            </div>
          </div>
          <div className="cs-stack">
            {["Python", "pandas", "statsmodels", "linearmodels", "Two-way FE", "Fama–MacBeth", "Newey–West", "Romano–Wolf", "Web scraping", "Refinitiv Eikon", "I/B/E/S", "yfinance"].map(s => <span key={s}>{s}</span>)}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>Association</b>Not a causal effect; the mechanism is unresolved.</div>
          <div className="cs-limit"><b>Small-firm effect</b>Value-weighted alpha is about zero.</div>
          <div className="cs-limit"><b>Costly to trade</b>~83% turnover a quarter; 0.35%/qtr left at 100 bp costs.</div>
          <div className="cs-limit"><b>Draft</b>Working paper v5; out-of-sample window is six quarters.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── page ────────────────────────────────────────────────────────── */
export default function SentimentProject({ onBack }) {
  const atlasRef = useRef(null);
  const goAtlas = () => atlasRef.current?.scrollIntoView({ behavior: "smooth" });
  return (
    <div className="cs">
      <TopBar title="Employee Sentiment & Stock Returns" onBack={onBack} links={[["signal", "Signal"], ["ratings", "Ratings"], ["atlas", "Atlas"], ["robust", "Robustness"], ["why", "Why"], ["data", "Data"]]} />
      <div className="cs-wrap">
        <Hero />
        <SignalSlider />
        <Portfolios />
        <RatingsForest onPromotions={goAtlas} />
        <PromotionsAtlas atlasRef={atlasRef} />
        <SpecCurve />
        <Horizon />
        <Mechanisms />
        <Pipeline />
        <Foot title="Employee Sentiment & Stock Returns" onBack={onBack} />
      </div>
    </div>
  );
}
