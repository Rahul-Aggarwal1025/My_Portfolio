import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { M, clamp, useCompact } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar, Foot } from "./ui";
import "../../styles/sentiment.css";
import "../../styles/glucose.css";

/* ─── Aggregate results only (Glucose_Forecasting_Results, Nov 2026) ───
   Every number is a mean (± SD) across test subjects, each subject the mean of 3 training runs.
   No participant identifiers or participant-level values appear on this page. */
const EXPS = {
  E1: { name: "CGM + heart rate", gen: "Within-subject", q: "Can a person's own earlier days forecast their later, unseen days?",
    inputs: { cgm: 1, hr: 1, time: 1 }, n: 10, cur: [8.74, 5.45], mae: 6.87, prevL: [10.36, 4.02], prevG: [8.72, 3.46], base: 22.7, pers: 8.78, lo: 3.38, hi: 22.45, seed: 0.74 },
  E2: { name: "CGM only", gen: "Cross-subject", q: "Can a model trained on other people forecast a new person after two days of calibration?",
    inputs: { cgm: 1, hr: 0, time: 1 }, n: 10, cur: [3.84, 0.76], mae: 2.78, prevL: [3.92, 0.92], prevG: [4.04, 1.02], base: 20.7, pers: 7.66, lo: 2.70, hi: 4.96, seed: 0.14 },
  E3: { name: "Heart rate only", gen: "Cross-dataset", q: "Without any glucose history, can heart rate forecast glucose on a new dataset and a new device?",
    inputs: { cgm: 0, hr: 1, time: 1 }, n: 16, cur: [20.62, 6.14], mae: 15.44, prevL: [22.85, 6.55], prevG: [22.80, 6.30], base: 20.3, pers: null, lo: 11.11, hi: 38.40, seed: 0.77 },
};
const INPUTS = [["cgm", "CGM history", "var(--cgm)"], ["hr", "Heart rate", "var(--hr)"], ["time", "Time of day", "var(--time)"]];

const HIST = [10, 30, 60, 90, 120, 150, 180], SPLIT = ["50/50", "70/30", "80/20", "85/15"], COH = [5, 15, 20, 25, 30];
const S = (a) => a.map(([m, sd]) => ({ m, sd }));
const SWEEPS = {
  E1: {
    history: { x: HIST, unit: "min of CGM history", h: 4, L: S([[10.39, 3.30], [10.41, 3.57], [10.24, 3.60], [10.64, 4.09], [10.36, 4.02], [10.74, 4.15], [10.58, 4.30]]), G: S([[9.34, 3.14], [8.84, 3.31], [8.72, 3.35], [8.81, 3.17], [8.72, 3.46], [8.87, 3.36], [8.87, 3.56]]), C: S([[7.91, 4.05], [7.56, 3.24], [7.52, 2.95], [7.99, 3.58], [8.74, 5.45], [9.01, 6.07], [9.11, 6.40]]) },
    split: { x: SPLIT, unit: "train / test split", h: 2, L: S([[13.19, 4.35], [10.38, 3.55], [10.36, 4.02], [10.09, 4.08]]), G: S([[10.10, 3.32], [8.77, 3.47], [8.72, 3.46], [8.49, 3.39]]), C: S([[9.66, 4.92], [8.57, 4.71], [8.74, 5.45], [8.53, 5.64]]) },
  },
  E2: {
    cohort: { x: COH, unit: "subjects in the training group", h: 2, note: "Separate group of 10 test subjects.", L: S([[7.42, 2.48], [4.66, 1.47], [4.65, 1.64], [4.49, 1.44], [4.52, 1.47]]), G: S([[6.87, 2.40], [4.73, 1.59], [4.87, 1.80], [4.73, 1.64], [4.83, 1.75]]), C: S([[6.87, 1.71], [4.12, 0.94], [3.97, 0.94], [4.10, 0.87], [4.06, 0.86]]) },
    history: { x: HIST, unit: "min of CGM history", h: 4, L: S([[6.25, 1.76], [4.15, 0.98], [3.86, 0.89], [4.01, 0.95], [3.92, 0.92], [4.02, 1.08], [3.97, 1.00]]), G: S([[6.32, 1.81], [4.12, 1.04], [4.01, 0.90], [3.98, 0.99], [4.04, 1.02], [3.95, 0.96], [4.04, 0.87]]), C: S([[4.50, 0.90], [4.23, 0.78], [3.99, 0.76], [3.90, 0.76], [3.84, 0.76], [3.89, 0.82], [3.99, 0.79]]) },
    split: { x: SPLIT, unit: "calibrate / test split of days 6–10", h: 0, note: "Splits after 50/50 use 9 subjects.", L: S([[3.92, 0.92], [4.06, 0.99], [4.01, 1.06], [3.78, 0.90]]), G: S([[4.04, 1.02], [4.03, 0.99], [4.06, 0.97], [3.77, 0.84]]), C: S([[3.84, 0.76], [3.91, 0.97], [3.74, 0.98], [3.64, 0.90]]) },
  },
  E3: {
    cohort: { x: COH, unit: "AI-READI subjects in pre-training", h: 2, L: S([[23.40, 6.53], [22.83, 6.59], [22.85, 6.55], [22.92, 6.74], [23.14, 6.66]]), G: S([[22.56, 6.55], [22.73, 6.50], [22.80, 6.30], [22.87, 6.45], [22.91, 6.44]]), C: S([[23.28, 6.22], [21.64, 6.04], [20.62, 6.14], [20.40, 5.97], [20.27, 6.13]]) },
    split: { x: SPLIT, unit: "calibrate / test split", h: 2, L: S([[23.79, 6.21], [21.91, 5.46], [22.85, 6.55], [22.92, 6.70]]), G: S([[24.31, 7.25], [22.05, 5.17], [22.80, 6.30], [22.90, 6.64]]), C: S([[22.78, 4.46], [21.06, 4.96], [20.62, 6.14], [21.23, 7.52]]) },
  },
};
const SWEEP_LABEL = { history: "History length", split: "Data split", cohort: "Training-group size" };
const MODELS = [["L", "Previous LSTM", "#9aa0a8"], ["G", "Previous GRU", "#6c5ce7"], ["C", "GRU(32)", "#E5574F"]];

function useAutoCycle(keys, ms, onUser) {
  const [k, setK] = useState(keys[0]);
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setK(x => keys[(keys.indexOf(x) + 1) % keys.length]), ms); return () => clearInterval(id); }, [auto, keys, ms]);
  return [k, v => { setAuto(false); setK(v); onUser?.(v); }];
}

/* ─── 0 · hero: the ladder ────────────────────────────────────────── */
function Meter({ e }) {
  const W = useCompact() ? 350 : 420, H = 126, L = 8, R = 12, X1 = 26;
  const sx = v => L + clamp(v, 0, X1) / X1 * (W - L - R);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Mean RMSE ${e.cur[0]} against a mean-predictor baseline of ${e.base}`}>
      {[0, 5, 10, 15, 20, 25].map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={22} y2={78} stroke="rgba(29,34,46,.08)" /><text x={sx(v)} y={97} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{v}</text></g>)}
      <rect x={sx(0)} y={34} width={sx(X1) - sx(0)} height={32} rx="8" fill="rgba(29,34,46,.05)" />
      <motion.rect x={sx(0)} y={34} height={32} rx="8" fill="#E5574F" stroke="#1D222E" strokeWidth="2" initial={false} animate={{ width: sx(e.cur[0]) - sx(0) }} transition={{ type: "spring", stiffness: 90, damping: 16 }} />
      <motion.g initial={false} animate={{ x: sx(e.base) }} transition={{ type: "spring", stiffness: 90, damping: 16 }}>
        <line x1={0} x2={0} y1={18} y2={80} stroke="#1D222E" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x={24} y={13} textAnchor="end" fontSize="13.5" fontWeight="600" fill="#1D222E">Mean predictor {e.base}</text>
      </motion.g>
      {e.pers != null && <motion.g initial={false} animate={{ x: sx(e.pers), opacity: 1 }}>
        <line x1={0} x2={0} y1={30} y2={70} stroke="#0E9F9A" strokeWidth="3" />
        <text x={0} y={119} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#0a6460">Persistence {e.pers}</text>
      </motion.g>}
      <text x={W - R} y={119} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">RMSE, mg/dL →</text>
    </svg>
  );
}

function Hero({ exp, setExp }) {
  const e = EXPS[exp], ratio = e.cur[0] / e.base;
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />In progress</span>
            <span>Wearables · deep learning · 5-min forecasts</span>
          </div>
          <h1 className="cs-h1">Can a wristband read <span>glucose?</span></h1>
          <p className="cs-lede">We take the glucose monitor away <b>one input at a time</b> and measure how much forecasting skill survives on <b>new people, a new dataset and a new device</b>.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> · data science · NIGM, a 5-person faculty-mentored team at Plaksha University</div>
          <div style={{ marginTop: 18 }}><span className="gl-priv">● Aggregates only · no participant-level data</span></div>
        </div>
        <div className="cs-flip">
          <div className="gl-exps">
            {Object.entries(EXPS).map(([k, x]) => (
              <button key={k} className={`gl-exp ${exp === k ? "on" : ""}`} onClick={() => setExp(k)}><b>{k}</b><span>{x.gen}</span></button>
            ))}
          </div>
          <div className="gl-inputs">
            {INPUTS.map(([k, l, c]) => <span key={k} className={`gl-in ${e.inputs[k] ? "" : "off"}`} style={{ color: c }}>{e.inputs[k] ? "●" : "○"} {l}</span>)}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <AnimatePresence mode="wait">
              <motion.span key={exp} className="cs-big num" style={{ color: ratio < 0.6 ? "#0E9F9A" : "#E5574F" }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                {e.cur[0].toFixed(2)}
              </motion.span>
            </AnimatePresence>
            <span style={{ font: "500 16px var(--sans)" }}>mg/dL RMSE · {ratio.toFixed(2)}× baseline</span>
          </div>
          <Meter e={e} />
          <div className="gl-q">{e.q}</div>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={142} /></b><span>subjects · 2 datasets</span></div>
        <div className="cs-stat"><b><CountUp to={377223} /></b><span>aligned 5-min records</span></div>
        <div className="cs-stat"><b><CountUp to={16} /></b><span>robustness settings</span></div>
        <div className="cs-stat"><b><CountUp to={3} /></b><span>training runs behind every number</span></div>
      </div>
    </>
  );
}

/* ─── 1 · leakage-free merge (illustrative signal) ────────────────── */
const SYN_HR = Array.from({ length: 61 }, (_, m) => (m === 37 || m === 38 ? 0 : Math.round(74 + 9 * Math.sin(m / 8.5) + 4 * Math.sin(m / 2.7 + 1) + 2 * Math.cos(m * 1.7))));
const SYN_G = Array.from({ length: 13 }, (_, i) => Math.round(122 + 22 * Math.sin(i * 5 / 16 - 0.6) + 5 * Math.sin(i * 1.3)));

function MergeScrubber() {
  const [i, setI] = useState(8);
  const t = i * 5;
  const c = useCompact();
  const W = c ? 370 : 600, H = 260, L = c ? 14 : 24, R = 14, sx = m => L + m / 60 * (W - L - R);
  const bar = Math.min(6, (W - L - R) / 60 * 0.66);
  const gy = g => 22 + (165 - g) / 70 * 70, hy = h => 222 - (h - 55) / 40 * 80;
  const back = [1, 2, 3, 4, 5].map(k => t - 5 + k).filter(m => m >= 0 && m <= 60);
  const vals = back.map(m => SYN_HR[m]), valid = vals.filter(v => v > 0), nonwear = vals.length - valid.length;
  const mean = valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
  return (
    <section className="cs-sec" id="merge">
      <Head n="01" eyebrow="Data engineering" title="One row per glucose reading. No peeking at the future" cap="Drag the cursor. Each CGM reading takes heart-rate features only from the five minutes before it." />
      <Reveal>
        <div className="cs-grid2">
          <div className="cs-card">
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Illustrative merge: heart-rate minutes before each glucose reading are used, later minutes are excluded">
              <text x={L} y={13} fontSize="14" fontWeight="600" fill="#b8372f">CGM, every 5 min</text>
              <text x={L} y={122} fontSize="14" fontWeight="600" fill="#5443c9">Heart rate, every minute</text>
              <rect x={sx(t - 5)} y={128} width={sx(t) - sx(t - 5)} height={100} fill="rgba(14,159,154,.14)" stroke="#0E9F9A" strokeWidth="1.5" />
              <rect x={sx(t)} y={128} width={Math.max(0, sx(Math.min(t + 5, 60)) - sx(t))} height={100} fill="rgba(229,87,79,.08)" stroke="#E5574F" strokeDasharray="4 3" />
              {t + 5 <= 60 && <text x={sx(t) + 8} y={246} fontSize="13.5" fontWeight="600" fill="#b8372f">future ✗</text>}
              <text x={sx(t) - 8} y={246} textAnchor={t > 5 ? "end" : "middle"} fontSize="13.5" fontWeight="600" fill="#0a6460">used ✓</text>
              {SYN_HR.map((h, m) => {
                const inB = m > t - 5 && m <= t;
                return h ? <rect key={m} x={sx(m) - bar / 2} y={hy(h)} width={bar} height={222 - hy(h)} rx="2" fill={inB ? "#0E9F9A" : "rgba(108,92,231,.45)"} />
                  : <text key={m} x={sx(m)} y={220} textAnchor="middle" fontSize="12" fill="#b8372f" fontWeight="700">0</text>;
              })}
              <path d={SYN_G.map((g, k) => `${k ? "L" : "M"}${sx(k * 5)},${gy(g)}`).join("")} fill="none" stroke="rgba(229,87,79,.35)" strokeWidth="2" />
              {SYN_G.map((g, k) => <circle key={k} cx={sx(k * 5)} cy={gy(g)} r={k === i ? 8 : 4.5} fill={k === i ? "#ff9f97" : "#E5574F"} stroke="#1D222E" strokeWidth={k === i ? 2.5 : 1} style={{ cursor: "pointer" }} onClick={() => setI(k)} />)}
              <line x1={sx(t)} x2={sx(t)} y1={18} y2={228} stroke="#1D222E" strokeWidth="2" />
              <text x={sx(t)} y={H - 12} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1D222E">t</text>
            </svg>
            <input className="cs-range" type="range" min={1} max={12} value={i} onChange={ev => setI(+ev.target.value)} aria-label="Glucose reading" />
            <div className="cs-note">Illustrative signal, not participant data. The red 0 marks a non-wear minute, which is excluded rather than averaged in.</div>
          </div>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">The merged row at t = {t} min</div>
            <div className="cs-kv" style={{ gridTemplateColumns: "auto 1fr" }}>
              <span>glucose</span><b>{SYN_G[i]} mg/dL · never interpolated</b>
              <span>hr_mean_back5</span><b>{mean == null ? "blank (missing, not 0)" : mean.toFixed(1) + " bpm"}</b>
              <span>hr_coverage</span><b>{valid.length}/5 minutes</b>
              <span>non-wear minutes</span><b style={{ color: nonwear ? "#E5574F" : undefined }}>{nonwear}</b>
              <span>window</span><b>(t − 5 min, t]</b>
            </div>
            <div className="cs-note" style={{ marginTop: 22 }}>Applied to both datasets:</div>
            <div className="cs-kv" style={{ marginTop: 8 }}>
              <span>AI-READI · Garmin</span><b>340,325 rows</b>
              <span>BIG IDEAs · Empatica</span><b>36,898 rows</b>
              <span>Merge audit</span><b>1,200 brute-force checks · 0 mismatches</b>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 2 · experiment design ───────────────────────────────────────── */
const LANES = {
  E1: [["Other subjects", [[0, 100, "none", "Not used"]]], ["Test subject", [[0, 80, "train", "Train · first 80%"], [80, 100, "test", "Test"]]]],
  E2: [["20 other subjects", [[0, 60, "pre", "Pre-train · days 0–6"], [60, 100, "none", ""]]], ["New subject", [[0, 60, "none", "Not used"], [60, 80, "train", "Calibrate"], [80, 100, "test", "Test 8–10"]]]],
  E3: [["20 AI-READI · Garmin", [[0, 100, "pre", "Pre-train · other dataset, other device"]]], ["BIG IDEAs · Empatica", [[0, 80, "train", "Calibrate · first 80%"], [80, 100, "test", "Test"]]]],
};
const LANE_FILL = { pre: "#E4E0FF", train: "#FFE0C2", test: "#1D222E", none: "transparent" };
function Design() {
  const [exp, setExp] = useState("E1");
  const e = EXPS[exp];
  return (
    <section className="cs-sec" id="design">
      <Head n="02" eyebrow="Experiment design" title="Each step removes glucose input and widens the gap to the test data"
        right={<Seg value={exp} onChange={setExp} options={Object.keys(EXPS).map(k => [k, `${k} · ${EXPS[k].name}`])} />} />
      <Reveal>
        <div className="cs-card">
          <div className="gl-inputs">{INPUTS.map(([k, l, c]) => <span key={k} className={`gl-in ${e.inputs[k] ? "" : "off"}`} style={{ color: c }}>{e.inputs[k] ? "●" : "○"} {l}</span>)}</div>
          {LANES[exp].map(([who, segs]) => (
            <div key={who} className="gl-lane">
              <span>{who}</span>
              <div className="gl-track">
                {segs.map(([a, b, kind, label], j) => (
                  <motion.div key={exp + who + j} className="gl-seg" initial={{ width: 0 }} animate={{ width: `${b - a}%` }} transition={{ duration: 0.6, delay: j * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    style={{ left: `${a}%`, background: LANE_FILL[kind], color: kind === "test" ? "#FAF6EE" : "#1D222E", borderRight: b === 100 ? 0 : undefined }}>{label}</motion.div>
                ))}
              </div>
            </div>
          ))}
          <div className="gl-key">
            <span><i style={{ background: LANE_FILL.pre }} />Pre-training</span>
            <span><i style={{ background: LANE_FILL.train }} />Training / calibration</span>
            <span><i style={{ background: LANE_FILL.test }} />Test, never seen in training</span>
            <span><i style={{ background: "repeating-linear-gradient(135deg, rgba(29,34,46,.15) 0 3px, transparent 3px 6px)" }} />Not used</span>
          </div>
          <div className="cs-note">{e.q} Every model forecasts glucose 5 minutes ahead (one CGM reading). n = {e.n} test subjects.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 3 · results across experiments ──────────────────────────────── */
function Results() {
  const [unit, setUnit] = useState("mg");
  const rows = Object.entries(EXPS);
  const c = useCompact();
  const W = c ? 370 : 760, L = c ? 14 : 156, R = c ? 46 : 46, RH = c ? 144 : 104, T = c ? 8 : 26, H = T + rows.length * RH + 26;
  const lift = c ? 44 : 0; // on phones the row title sits above its bars
  const X1 = unit === "mg" ? 30 : 1.6;
  const sx = v => L + clamp(v, 0, X1) / X1 * (W - L - R);
  const val = (e, v) => unit === "mg" ? v : v / e.base;
  const ticks = unit === "mg" ? [0, 5, 10, 15, 20, 25, 30] : [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5];
  return (
    <section className="cs-sec" id="results">
      <Head n="03" eyebrow="Results" title="With glucose history, skill is high. With heart rate alone, it's at the baseline"
        cap="Mean RMSE across test subjects (dot) ± SD between subjects (bar). Dashed line: always predicting the subject's average glucose."
        right={<Seg value={unit} onChange={setUnit} options={[["mg", "mg/dL"], ["ratio", "× baseline"]]} />} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "100%" }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="E1 8.74 and E2 3.84 mg/dL are far below their baselines; E3 20.62 is at its 20.3 baseline">
              {ticks.map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={T - 6} y2={H - 22} stroke="rgba(29,34,46,.07)" /><text x={sx(v)} y={H - 6} textAnchor="middle" fontSize="12.5" fill="rgba(29,34,46,.76)">{unit === "mg" ? v : v + "×"}</text></g>)}
              {unit === "ratio" && <line x1={sx(1)} x2={sx(1)} y1={T - 10} y2={H - 22} stroke="#1D222E" strokeWidth="2.4" strokeDasharray="5 3" />}
              {rows.map(([k, e], r) => {
                const y0 = T + r * RH;
                return (
                  <g key={k}>
                    <rect x={4} y={y0 + 2} width={W - 8} height={RH - 8} rx="10" fill={r % 2 ? "transparent" : "rgba(29,34,46,.025)"} />
                    <text x={14} y={y0 + (c ? 26 : 32)} fontSize={c ? 18 : 21} fontWeight="800" fill="#1D222E">{k}</text>
                    <text x={c ? 46 : 14} y={y0 + (c ? 25 : 53)} fontSize={c ? 15 : 14} fontWeight="600" fill="#1D222E">{e.name}</text>
                    <text x={c ? 46 : 14} y={y0 + (c ? 43 : 71)} fontSize="12.5" fill="rgba(29,34,46,.76)">{e.gen}, n = {e.n}</text>
                    {unit === "mg" && <motion.line initial={false} animate={{ x1: sx(e.base), x2: sx(e.base) }} y1={y0 + 8 + lift} y2={y0 + RH - 12} stroke="#1D222E" strokeWidth="2.4" strokeDasharray="5 3" />}
                    {unit === "mg" && e.pers != null && <line x1={sx(e.pers)} x2={sx(e.pers)} y1={y0 + 14 + lift} y2={y0 + RH - 18} stroke="#0E9F9A" strokeWidth="3" />}
                    {MODELS.map(([mk, , col], j) => {
                      const [m, sd] = mk === "C" ? e.cur : mk === "L" ? e.prevL : e.prevG, y = y0 + 26 + lift + j * 24;
                      return (
                        <g key={mk}>
                          <motion.line initial={false} animate={{ x1: sx(val(e, Math.max(m - sd, 0))), x2: sx(val(e, m + sd)) }} y1={y} y2={y} stroke={col} strokeWidth={mk === "C" ? 6 : 4} strokeLinecap="round" opacity=".4" />
                          <motion.circle initial={false} animate={{ cx: sx(val(e, m)) }} cy={y} r={mk === "C" ? 7.5 : 5} fill={col} stroke="#1D222E" strokeWidth={mk === "C" ? 2 : 1} />
                          <motion.text initial={false} animate={{ x: Math.min(sx(val(e, m + sd)) + 10, W - 40) }} y={y + 4.5} fontSize="13" paintOrder="stroke" stroke="#fff" strokeWidth="4" fontWeight={mk === "C" ? 700 : 500} fill={mk === "C" ? "#1D222E" : "rgba(29,34,46,.76)"}>{unit === "mg" ? m.toFixed(2) : (m / e.base).toFixed(2) + "×"}</motion.text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="cs-chips" style={{ marginTop: 16 }}>
            {MODELS.map(([k, l, c]) => <span key={k} className="cs-chip" style={{ color: c, borderColor: c, cursor: "default" }}>● <span style={{ color: "#1D222E" }}>{l}</span></span>)}
            <span className="cs-chip" style={{ cursor: "default" }}>┆ Mean-predictor baseline</span>
            <span className="cs-chip" style={{ color: "#0E9F9A", borderColor: "#0E9F9A", cursor: "default" }}>| Persistence (last reading)</span>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          <div className="cs-ins"><b className="num" style={{ color: "#0E9F9A" }}>0.19×</b><span>E2 error relative to the baseline: about a fifth, and half of persistence (3.84 vs 7.66)</span></div>
          <div className="cs-ins"><b className="num">{M}2.23</b><span>mg/dL lower E3 error for GRU(32) than the previous LSTM (22.85 → 20.62)</span></div>
          <div className="cs-ins"><b className="num" style={{ color: "#E5574F" }}>1.02×</b><span>E3 against its baseline: heart rate at one reading a minute is not yet enough</span></div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 4 · robustness explorer ─────────────────────────────────────── */
function Robustness() {
  const [exp, setExp] = useState("E3");
  const keys = Object.keys(SWEEPS[exp]);
  const [sw, setSw] = useState("cohort");
  const kSw = keys.includes(sw) ? sw : keys[0];
  const D = SWEEPS[exp][kSw], e = EXPS[exp];
  const [hov, setHov] = useState(D.h);
  const hi = clamp(hov, 0, D.x.length - 1);
  const c = useCompact();
  const W = c ? 380 : 720, H = c ? 320 : 300, L = c ? 32 : 40, R = c ? 10 : 20, T = 18, B = 46;
  const all = ["L", "G", "C"].flatMap(k => D[k].map(p => p.m)).concat(D.C.map(p => p.m - p.sd), D.C.map(p => p.m + p.sd));
  const showBase = e.base < Math.max(...all) + 2;
  const lo = Math.max(0, Math.floor(Math.min(...all) - 1)), top = Math.ceil(Math.max(...all, showBase ? e.base : 0) + 1);
  const sx = i => L + (i + 0.5) / D.x.length * (W - L - R), sy = v => T + (top - v) / (top - lo) * (H - T - B);
  const line = k => D[k].map((p, i) => `${i ? "L" : "M"}${sx(i)},${sy(p.m)}`).join("");
  const band = D.C.map((p, i) => `${i ? "L" : "M"}${sx(i)},${sy(clamp(p.m + p.sd, lo, top))}`).join("") + D.C.map((p, i) => [i, p]).reverse().map(([i, p]) => `L${sx(i)},${sy(clamp(p.m - p.sd, lo, top))}`).join("") + "Z";
  const step = (top - lo) > 12 ? 5 : (top - lo) > 5 ? 2 : 1;
  const ticks = []; for (let v = Math.ceil(lo / step) * step; v <= top; v += step) ticks.push(v);
  const range = Math.max(...D.C.map(p => p.m)) - Math.min(...D.C.map(p => p.m));
  return (
    <section className="cs-sec" id="robust">
      <Head n="04" eyebrow="Robustness" title="Change one setting at a time and see what moves" cap="16 settings, each the mean of 3 training runs per subject. The band is ±1 SD between subjects for GRU(32)." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-ctrl">
            <div><label>Experiment</label><br /><Seg value={exp} onChange={k => { setExp(k); const ks = Object.keys(SWEEPS[k]); const nk = ks.includes(kSw) ? kSw : ks[0]; setSw(nk); setHov(SWEEPS[k][nk].h); }} options={Object.keys(SWEEPS).map(k => [k, k])} /></div>
            <div><label>Vary</label><br /><Seg value={kSw} onChange={k => { setSw(k); setHov(SWEEPS[exp][k].h); }} options={keys.map(k => [k, SWEEP_LABEL[k]])} /></div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div style={{ font: "600 14.5px var(--sans)", color: "var(--ink3)" }}>GRU(32) range across this sweep</div>
              <div style={{ font: "800 28px var(--sans)" }} className="num">{range.toFixed(2)} <span style={{ font: "500 15px var(--sans)" }}>mg/dL</span></div>
            </div>
          </div>
          <div className="cs-scroll" style={{ "--minw": "100%" }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`${exp} ${SWEEP_LABEL[kSw]} sweep`} onMouseLeave={() => setHov(D.h)}>
              {ticks.map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="rgba(29,34,46,.07)" /><text x={L - 8} y={sy(v) + 4} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v}</text></g>)}
              {showBase && <g><line x1={L} x2={W - R} y1={sy(e.base)} y2={sy(e.base)} stroke="#1D222E" strokeWidth="2" strokeDasharray="6 4" /><text x={W - R} y={sy(e.base) + 18} textAnchor="end" fontSize="12.5" fontWeight="600" fill="#1D222E" paintOrder="stroke" stroke="#fff" strokeWidth="4">Mean-predictor baseline {e.base}</text></g>}
              <rect x={sx(D.h) - 26} y={T} width={52} height={H - T - B} fill="rgba(255,159,151,.18)" rx="6" />
              <text x={sx(D.h)} y={T + 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="#b8372f">Headline</text>
              <motion.path key={exp + kSw + "b"} d={band} fill="rgba(229,87,79,.10)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
              {MODELS.map(([k, , col]) => <motion.path key={exp + kSw + k} d={line(k)} fill="none" stroke={col} strokeWidth={k === "C" ? 3.2 : 2} strokeDasharray={k === "L" ? "5 4" : ""} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />)}
              {MODELS.map(([k, , col]) => D[k].map((p, i) => <circle key={k + i} cx={sx(i)} cy={sy(p.m)} r={k === "C" ? (i === hi ? 7 : 5) : 3.5} fill={col} stroke="#1D222E" strokeWidth={k === "C" ? 1.5 : 0.8} />))}
              {D.x.map((x, i) => <g key={i} onMouseEnter={() => setHov(i)} onClick={() => setHov(i)} style={{ cursor: "pointer" }}>
                <rect x={sx(i) - 26} y={T} width={52} height={H - T - 14} fill="transparent" />
                <text x={sx(i)} y={H - 26} textAnchor="middle" fontSize="13" fontWeight={i === hi ? 700 : 500} fill="#1D222E">{x}</text>
              </g>)}
              <text x={W - R} y={H - 5} textAnchor="end" fontSize="12.5" fontWeight="500" fill="rgba(29,34,46,.84)">{D.unit.charAt(0).toUpperCase() + D.unit.slice(1)} →</text>
            </svg>
          </div>
          <div style={{ display: "flex", gap: "8px 22px", flexWrap: "wrap", alignItems: "baseline", marginTop: 14 }}>
            <span style={{ font: "700 15.5px var(--sans)" }}>{D.x[hi]}{kSw === "history" ? " min" : kSw === "cohort" ? " subjects" : ""}</span>
            {MODELS.map(([k, l, col]) => <span key={k} style={{ font: "400 15.5px var(--sans)" }}><span style={{ color: col }}>●</span> {l} <b className="num">{D[k][hi].m.toFixed(2)}</b> <span style={{ color: "var(--ink3)" }}>± {D[k][hi].sd.toFixed(2)}</span></span>)}
          </div>
          {D.note && <div className="cs-note">{D.note}</div>}
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 5 · leakage-free rebuild + reproducibility ──────────────────── */
const BA = [
  ["Architecture", "Two-layer LSTM and GRU", "GRU(32) → Dense(16) → Dense(1)"],
  ["Missing readings", "Filled by linear interpolation", "Left missing; affected rows dropped"],
  ["Input windows", "Could span the train/test boundary or two subjects", "Never cross; gaps over 5.5 min dropped"],
  ["Scaling fitted on", "The whole record, test data included", "Training data only"],
  ["Normalisation", "Min–max", "z-score"],
  ["Fine-tuning", "Optimiser state carried over from pre-training", "Fresh Adam, lr 1e-4"],
];
function Rebuild() {
  const [cur, setCur] = useState(true);
  return (
    <section className="cs-sec" id="rebuild">
      <Head n="05" eyebrow="Model development" title="Rebuilt so that nothing from the test period reaches training"
        cap="Issues found while stress-testing the original pipeline: interpolation across the split, test-fitted scaling, windows crossing subjects, and optimiser state carried between test people."
        right={<Seg value={cur ? "c" : "p"} onChange={k => setCur(k === "c")} options={[["p", "Previous"], ["c", "GRU(32)"]]} />} />
      <div className="cs-grid2">
        <Reveal>
          <div className="gl-ba">
            {BA.map(([k, p, c]) => [
              <div key={k + "k"} className="k">{k}</div>,
              <div key={k + "v"} className={`v ${cur ? "cur" : "prev"}`}>
                <AnimatePresence mode="wait"><motion.span key={String(cur)} initial={{ opacity: 0, x: cur ? 12 : -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} style={{ display: "inline-block" }}>{cur ? "✓ " + c : "✗ " + p}</motion.span></AnimatePresence>
              </div>,
            ])}
          </div>
          <div className="cs-note">All changes were made together, so no single one gets the credit.</div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="cs-card" style={{ height: "100%" }}>
            <div className="cs-eyebrow">Does it reproduce? SD of RMSE</div>
            {Object.entries(EXPS).map(([k, e]) => (
              <div key={k} style={{ marginTop: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", font: "600 15.5px var(--sans)" }}><span>{k} · {e.name}</span></div>
                {[["Between 3 retrainings", e.seed, "#0E9F9A"], ["Between subjects", e.cur[1], "#E5574F"]].map(([l, v, c]) => (
                  <div key={l} style={{ display: "grid", gridTemplateColumns: "156px 1fr 44px", gap: 10, alignItems: "center", marginTop: 7, font: "400 15px var(--sans)", color: "var(--ink2)" }}>
                    <span>{l}</span>
                    <span style={{ height: 12, background: "rgba(29,34,46,.06)", borderRadius: 6, position: "relative", overflow: "hidden" }}>
                      <motion.span style={{ position: "absolute", left: 0, top: 0, bottom: 0, background: c, borderRadius: 6 }} initial={{ width: 0 }} whileInView={{ width: `${v / 6.5 * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
                    </span>
                    <b className="num" style={{ font: "600 15px var(--sans)", textAlign: "right", color: "#1D222E" }}>{v.toFixed(2)}</b>
                  </div>
                ))}
              </div>
            ))}
            <div className="cs-note">Retraining moves results far less than people differ from each other.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 6 · next step: raw PPG ──────────────────────────────────────── */
function PPGWave() {
  const W = 360, H = 90;
  const d = useMemo(() => { let s = ""; for (let x = 0; x <= W * 2; x += 2) { const p = (x % 60) / 60; const y = 50 - 30 * Math.exp(-((p - 0.22) ** 2) / 0.006) - 10 * Math.exp(-((p - 0.5) ** 2) / 0.01) + 3 * Math.sin(x / 7); s += `${x ? "L" : "M"}${x},${y.toFixed(1)}`; } return s; }, []);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Illustrative fast PPG waveform">
      <defs><clipPath id="gl-wclip"><rect x="0" y="0" width={W} height={H} /></clipPath></defs>
      <g clipPath="url(#gl-wclip)"><motion.path d={d} fill="none" stroke="#E5574F" strokeWidth="2" animate={{ x: [0, -W] }} transition={{ duration: 6, ease: "linear", repeat: Infinity }} /></g>
    </svg>
  );
}
function NextStep() {
  return (
    <section className="cs-sec" id="next">
      <Head n="06" eyebrow="Next step" title="The signal is the limit, so the next step is raw PPG" cap="E3 shows that one heart-rate reading a minute is not enough. The team's prototype records the raw optical signal instead." />
      <Reveal>
        <div className="gl-dense">
          <div className="cs-card">
            <div className="cs-eyebrow">Today · heart rate</div>
            <svg viewBox="0 0 360 90" className="cs-svg" role="img" aria-label="Two readings per 100 seconds">
              <line x1="10" x2="350" y1="60" y2="60" stroke="rgba(29,34,46,.2)" strokeWidth="2" />
              {[90, 270].map(x => <motion.circle key={x} cx={x} cy={60} r="9" fill="#6c5ce7" stroke="#1D222E" strokeWidth="2" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} />)}
              <text x="10" y="87" fontSize="12.5" fill="rgba(29,34,46,.76)">0 s</text><text x="350" y="87" textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">100 s</text>
            </svg>
            <div className="gl-big num">≈ 2</div>
            <div className="cs-note" style={{ marginTop: 4 }}>readings per 100 s · no heart-rate reference</div>
          </div>
          <div className="cs-card">
            <div className="cs-eyebrow">Prototype · raw IR + red PPG at 100 Hz</div>
            <PPGWave />
            <div className="gl-big num" style={{ color: "#E5574F" }}><CountUp to={10000} /></div>
            <div className="cs-note" style={{ marginTop: 4 }}>samples per channel per 100 s · fingertip oximeter as reference · waveform illustrative</div>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.06}>
        <div className="cs-card soft" style={{ marginTop: 16, display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
          <div><div className="gl-big num">25</div><div className="cs-note" style={{ marginTop: 2 }}>subjects proposed</div></div>
          <div><div className="gl-big num">≈10 h</div><div className="cs-note" style={{ marginTop: 2 }}>each, over 3 days</div></div>
          <div style={{ flex: 1, minWidth: 240, font: "400 16px/1.55 var(--sans)", color: "var(--ink2)" }}>
            Arduino-based arm-strap device, CGM as the glucose reference. Comparing 40 s and 100 s windows is still open. <b style={{ color: "#1D222E" }}>Proposed, not yet run, and not clinically validated.</b>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 7 · role ────────────────────────────────────────────────────── */
function Role() {
  return (
    <section className="cs-sec" id="role">
      <Head n="07" eyebrow="My part" title="Data science: the data, the pipeline and the evidence" />
      <Reveal>
        <div className="gl-role">
          <div className="cs-ins"><b className="num">377,223</b><span>5-minute rows built from two datasets with leak-free heart-rate windows</span></div>
          <div className="cs-ins"><b className="num">1,200 / 0</b><span>brute-force merge checks / mismatches</span></div>
          <div className="cs-ins"><b className="num">4 leaks</b><span>found while stress-testing the original pipeline, removed in the GRU(32) rebuild</span></div>
          <div className="cs-ins"><b className="num">16 × 3</b><span>robustness settings × training seeds, summarised for the team</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <div className="cs-stack" style={{ marginTop: 0 }}>
            {["Python", "pandas", "TensorFlow / Keras", "GRU · LSTM", "NumPy", "Parquet", "AI-READI", "BIG IDEAs (PhysioNet)", "Dexcom G6", "Garmin", "Empatica E4"].map(s => <span key={s}>{s}</span>)}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>Not clinical</b>Prototype research results, not clinically validated.</div>
          <div className="cs-limit"><b>E3 at baseline</b>Heart rate alone does not yet beat predicting the average.</div>
          <div className="cs-limit"><b>Needs calibration</b>Every test subject is calibrated on part of their own CGM record.</div>
          <div className="cs-limit"><b>Small groups</b>10 to 16 test subjects per experiment; 5-minute horizon only.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── page ────────────────────────────────────────────────────────── */
const EXP_KEYS = ["E1", "E2", "E3"];
export default function GlucoseProject({ onBack }) {
  const [exp, setExp] = useAutoCycle(EXP_KEYS, 3800);
  return (
    <div className="cs gl">
      <TopBar title="Non-Invasive Glucose Monitoring" onBack={onBack} links={[["merge", "Data"], ["design", "Design"], ["results", "Results"], ["robust", "Robustness"], ["rebuild", "Model"], ["next", "Next"]]} />
      <div className="cs-wrap">
        <Hero exp={exp} setExp={setExp} />
        <MergeScrubber />
        <Design />
        <Results />
        <Robustness />
        <Rebuild />
        <NextStep />
        <Role />
        <Foot title="Non-Invasive Glucose Monitoring" onBack={onBack} />
      </div>
    </div>
  );
}
