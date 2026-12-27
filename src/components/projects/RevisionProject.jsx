import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clamp, sgn, useCompact } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar, Foot } from "./ui";
import DATA from "../../data/revision_data.json";
import "../../styles/sentiment.css";
import "../../styles/glucose.css";
import "../../styles/revision.css";

/* ─── Analyst revisions vs earnings surprises (BU3001 Corporate Finance, Nov 2026)
   Every number on this page comes from 04_workspace/output (tables/*.csv, logs/*.log). ─── */

const RED = "#b8302f", BLUE = "#1c5cab", GREY = "#898781";
const QCOL = { Q1: RED, Q2: GREY, Q3: GREY, Q4: GREY, Q5: BLUE };
const DAYS = Array.from({ length: 62 }, (_, i) => i - 1); // day −1 … +60

function useAutoCycle(keys, ms) {
  const [k, setK] = useState(keys[0]);
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setK(x => keys[(keys.indexOf(x) + 1) % keys.length]), ms); return () => clearInterval(id); }, [auto, keys, ms]);
  return [k, v => { setAuto(false); setK(v); }];
}

/* ─── 0 · hero ─────────────────────────────────────────────────────── */
const SORTS = ["Surprise", "Revision"];
function MiniFan({ sort }) {
  const Q = DATA.quint[sort];
  const W = useCompact() ? 350 : 420, H = 184, L = 36, R = 10, T = 16, B = 26;
  const sx = d => L + (d + 1) / 61 * (W - L - R), sy = v => T + (3.6 - v) / 7.4 * (H - T - B);
  const line = a => a.map((v, i) => `${i ? "L" : "M"}${sx(DAYS[i]).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Cumulative abnormal return by ${sort.toLowerCase()} quintile, day −1 to +60`}>
      {[-3, 0, 3].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.3)"} /><text x={L - 6} y={sy(v) + 4.5} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">{v > 0 ? "+" + v : v}%</text></g>)}
      {["Q2", "Q3", "Q4", "Q1", "Q5"].map(q => (
        <motion.path key={sort + q} d={line(Q[q])} fill="none" stroke={QCOL[q]} strokeWidth={q === "Q1" || q === "Q5" ? 2.8 : 1.4} opacity={q === "Q1" || q === "Q5" ? 1 : .6}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }} />
      ))}
      <text x={W - R} y={sy(Q.Q5[61]) - 9} textAnchor="end" fontSize="13" fontWeight="600" fill={BLUE}>Q5, most good news</text>
      <text x={W - R} y={sy(Q.Q1[61]) + 18} textAnchor="end" fontSize="13" fontWeight="600" fill={RED}>Q1, most bad news</text>
      <text x={L} y={H - 4} fontSize="13" fill="rgba(29,34,46,.76)">Day −1</text>
      <text x={W - R} y={H - 4} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">Day +60</text>
    </svg>
  );
}

function Hero({ sort, setSort }) {
  const Q = DATA.quint[sort], spread = Q.Q5[61] - Q.Q1[61];
  const good = sort === "Surprise";
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />Final paper · Dec 2026</span>
            <span>Empirical corporate finance · Nifty 500 · 2018–2026</span>
          </div>
          <h1 className="cs-h1">Analysts are <span>late.</span></h1>
          <p className="cs-lede">At earnings time the <b>surprise</b> moves Indian stocks and the 3-month <b>forecast revision</b> adds nothing. Around the revisions themselves, <b>prices move first</b>.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> · data collection and all analysis · team of 3, BU3001 Corporate Finance, Plaksha University</div>
        </div>
        <div className="cs-flip">
          <div className="cs-flip-tabs">
            {SORTS.map(s => <button key={s} className={sort === s ? "on" : ""} onClick={() => setSort(s)}>Sort by {s.toLowerCase()}</button>)}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <AnimatePresence mode="wait">
              <motion.span key={sort} className="cs-big num" style={{ color: good ? BLUE : "#8a8f98" }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>
                {sgn(spread, 2)} pp
              </motion.span>
            </AnimatePresence>
            <span style={{ font: "500 16px var(--sans)" }}>Q5 − Q1 by day +60</span>
          </div>
          <MiniFan sort={sort} />
          <div className="cs-flip-sub">{good
            ? "Sorted by earnings surprise, the five groups fan out in order and keep drifting for 60 days."
            : "Sorted by the 3-month analyst revision, the groups barely separate and are not in order (Q4 ends highest)."}</div>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={857} /></b><span>firms pulled from LSEG</span></div>
        <div className="cs-stat"><b><CountUp to={1785750} /></b><span>clean daily prices</span></div>
        <div className="cs-stat"><b><CountUp to={3345} /></b><span>earnings announcements</span></div>
        <div className="cs-stat"><b><CountUp to={5012} /></b><span>dated analyst revisions</span></div>
      </div>
    </>
  );
}

/* ─── 1 · rebuilding the universe ─────────────────────────────────── */
// 01_universe_fix.log: AMFI top-500 lists, slots with LSEG data before vs after the ISIN repair
const UNI = [["Dec-2017", 495, 448], ["Jun-2018", 496, 450], ["Dec-2018", 497, 453], ["Jun-2019", 498, 454], ["Dec-2019", 497, 452], ["Jun-2020", 496, 455], ["Dec-2020", 496, 455], ["Jun-2021", 495, 455], ["Dec-2021", 495, 460], ["Jun-2022", 495, 465], ["Dec-2022", 499, 471], ["Jun-2023", 498, 470], ["Dec-2023", 499, 471], ["Jun-2024", 498, 475], ["Dec-2024", 500, 484], ["Jun-2025", 500, 491], ["Dec-2025", 500, 497], ["Jun-2026", 499, 499]];
const FUNNEL = [["Earnings announcements, cleaned", 14556], ["Day 0 inside Jan 2018 – Jun 2026", 11990], ["In the AMFI top 500 on day 0", 10230], ["Consensus on record at the report", 9543], ["At least 3 analysts", 4113], ["All variables present", 3346], ["After the consensus-error screen", 3345]];

function Universe() {
  const [p, setP] = useState(0);
  const [after, setAfter] = useState(true);
  const [ok, pre] = [UNI[p][1], UNI[p][2]];
  const cells = Array.from({ length: 500 }, (_, i) => i < pre ? "a" : i < ok ? "b" : "c");
  return (
    <section className="cs-sec" id="data">
      <Head n="01" eyebrow="Data engineering" title="Rebuilding the Nifty 500 as it actually was, half-year by half-year"
        cap="18 AMFI top-500 lists define who is in the sample on each date. 68 firms had changed ISIN, so their early years silently vanished. I mapped old ISINs to new ones through NSE symbols."
        right={<Seg value={after ? "a" : "b"} onChange={k => setAfter(k === "a")} options={[["b", "Before fix"], ["a", "After fix"]]} />} />
      <div className="cs-grid2">
        <Reveal>
          <div className="cs-card">
            <div className="rv-slots" role="img" aria-label={`${UNI[p][0]}: ${after ? ok : pre} of 500 index slots have LSEG data`}>
              {cells.map((c, i) => <span key={i} className={`rv-slot ${c === "a" ? "ok" : c === "b" ? (after ? "fix" : "gone") : "gone"}`} style={{ transitionDelay: `${(i % 25) * 6}ms` }} />)}
            </div>
            <div className="cs-play" style={{ marginTop: 14 }}>
              <span className="when" style={{ textAlign: "left", minWidth: 90 }}>{UNI[p][0]}</span>
              <input type="range" min={0} max={UNI.length - 1} value={p} onChange={e => setP(+e.target.value)} aria-label="AMFI list" />
            </div>
            <div className="gl-key" style={{ marginTop: 10 }}>
              <span><i style={{ background: "#1D222E" }} />Found directly</span>
              <span><i style={{ background: "#fab1a0" }} />Recovered by the ISIN fix</span>
              <span><i style={{ background: "transparent" }} />Still missing</span>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">{UNI[p][0]} list · 500 slots</div>
            <div className="cs-big num">{after ? ok : pre}<span style={{ font: "800 18px var(--sans)", color: "var(--ink3)" }}> / 500</span></div>
            <div className="cs-kv">
              <span>Recovered by the fix</span><b>+{ok - pre} firms</b>
              <span>All 18 lists, before</span><b>8,405 / 9,000 slots</b>
              <span>All 18 lists, after</span><b>8,953 / 9,000 slots</b>
              <span>Examples recovered</span><b>Kotak, Bajaj Finance, HDFC Bank, Tata Steel</b>
            </div>
            <div className="cs-note">Before the fix Kotak Mahindra Bank was “outside the index” in every year from 2017 to 2025.</div>
          </div>
        </Reveal>
      </div>
      <Reveal delay={0.05}>
        <div className="cs-grid2" style={{ marginTop: 20 }}>
          <div className="cs-card">
            <div className="cs-eyebrow" style={{ marginBottom: 12 }}>From raw announcements to the regression sample</div>
            <div className="cs-funnel">
              {FUNNEL.map(([l, n], i) => (
                <div className="cs-fun-row" key={l}>
                  <motion.div className="cs-fun-bar num" style={{ background: i === FUNNEL.length - 1 ? "#1D222E" : "var(--gold)", color: i === FUNNEL.length - 1 ? "#FAF6EE" : "#1D222E" }}
                    initial={{ width: 0 }} whileInView={{ width: `${Math.max(16, n / 14556 * 100)}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .06 }}>
                    {n.toLocaleString("en-US")}
                  </motion.div>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="cs-card">
            <div className="cs-eyebrow" style={{ marginBottom: 10 }}>Cleaning ledger</div>
            {[["1,147", "duplicate (ISIN, date) price rows: identical close with a zero-volume twin"],
              ["68", "firms that changed ISIN, re-linked through their NSE symbol"],
              ["1", "consensus record above the share price (Maruti, 82,032 EPS) screened out"],
              ["15:30", "IST cut-off: results after market close count from the next trading day"],
              ["44,163", "firm-months in the second panel (757 firms, 101 months)"]].map(([b, t]) => (
              <div key={b} className="rv-ledger"><b className="num">{b}</b><span>{t}</span></div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 2 · the race on earnings day ────────────────────────────────── */
function QuintileRace() {
  const [sort, setSort] = useState("Surprise");
  const [day, setDay] = useState(60);
  const Q = DATA.quint[sort];
  const c = useCompact();
  const W = c ? 380 : 760, H = 330, L = c ? 40 : 46, R = c ? 88 : 104, T = 16, B = 34;
  const sx = d => L + (d + 1) / 61 * (W - L - R), sy = v => T + (3.6 - v) / 7.4 * (H - T - B);
  const line = a => a.map((v, i) => `${i ? "L" : "M"}${sx(DAYS[i]).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  const idx = day + 1;
  const order = ["Q5", "Q4", "Q3", "Q2", "Q1"];
  // end labels, nudged apart when two lines finish close together
  const ly = {};
  [...order].sort((a, b) => Q[b][61] - Q[a][61]).reduce((prev, q) => (ly[q] = Math.max(sy(Q[q][61]) + 4.5, prev + 16)), -99);
  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W;
    setDay(clamp(Math.round((x - L) / (W - L - R) * 61 - 1), -1, 60));
  };
  return (
    <section className="cs-sec" id="race">
      <Head n="02" eyebrow="Earnings day" title="Sort the same 3,345 announcements two ways. Only one sort separates the stocks"
        cap="Average cumulative abnormal return (vs the Nifty 500) from the day before results to 60 trading days after, by quintile. 669 announcements per group."
        right={<Seg value={sort} onChange={setSort} options={SORTS.map(s => [s, "By " + s.toLowerCase()])} />} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "100%" }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`${sort} quintiles: Q5 ${Q.Q5[61].toFixed(2)}%, Q1 ${Q.Q1[61].toFixed(2)}% at day 60`} onMouseMove={onMove} style={{ cursor: "crosshair" }}>
              {[-3, -2, -1, 0, 1, 2, 3].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.35)"} /><text x={L - 8} y={sy(v) + 4.5} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v > 0 ? "+" + v : v}%</text></g>)}
              {[0, 10, 20, 30, 40, 50, 60].map(d => <text key={d} x={sx(d)} y={H - 12} textAnchor="middle" fontSize="12.5" fill="rgba(29,34,46,.76)">{d ? "+" + d : "0"}</text>)}
              <rect x={sx(-1)} y={T} width={sx(1) - sx(-1)} height={H - T - B} fill="rgba(250,177,160,.25)" />
              <text x={sx(1) + 6} y={H - B - 8} fontSize="12.5" fontWeight="500" fill="rgba(29,34,46,.84)">← results out</text>
              {["Q2", "Q3", "Q4", "Q1", "Q5"].map(q => (
                <motion.path key={sort + q} d={line(Q[q])} fill="none" stroke={QCOL[q]} strokeWidth={q === "Q1" || q === "Q5" ? 3.2 : 1.8} opacity={q === "Q1" || q === "Q5" ? 1 : .7}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
              ))}
              {order.map(q => <text key={q} x={W - R + 8} y={ly[q]} fontSize="13" fontWeight="600" fill={QCOL[q] === GREY ? "#5f5d58" : QCOL[q]}>{q} {sgn(Q[q][61], 2)}%</text>)}
              <line x1={sx(day)} x2={sx(day)} y1={T} y2={H - B} stroke="#1D222E" strokeWidth="1.5" strokeDasharray="4 3" />
              {order.map(q => <circle key={q} cx={sx(day)} cy={sy(Q[q][idx])} r={q === "Q1" || q === "Q5" ? 5.5 : 4} fill={QCOL[q]} stroke="#1D222E" strokeWidth="1.2" />)}
            </svg>
          </div>
          <div className="rv-read">
            <span className="d num">Day {day > 0 ? "+" + day : day}</span>
            {order.map(q => <span key={q}><i style={{ background: QCOL[q] }} />{q} <b className="num">{sgn(Q[q][idx], 2)}%</b></span>)}
            <span className="sp">Q5 − Q1 <b className="num">{sgn(Q.Q5[idx] - Q.Q1[idx], 2)} pp</b></span>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          <div className="cs-ins"><b className="num" style={{ color: BLUE }}>+3.45 pp</b><span>gap between the best and worst surprise groups by the day after results</span></div>
          <div className="cs-ins"><b className="num" style={{ color: BLUE }}>+6.22 pp</b><span>and it keeps widening for 60 days: post-earnings drift, as in the US evidence</span></div>
          <div className="cs-ins"><b className="num" style={{ color: "#8a8f98" }}>Q4 &gt; Q5</b><span>sorted by revision, the most upgraded stocks don’t even finish on top</span></div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 3 · the regression ──────────────────────────────────────────── */
// T2_h1_regression.csv: coefficient × 100 = percentage points per 1 SD; se firm / two-way
const COEF = {
  short: { Surprise: [0.983, 0.1187, 0.1300], Revision: [0.041, 0.0938, 0.1186], Momentum: [0.010, 0.1053, 0.1344], wald: ["< 0.001", "< 0.001"], r2: 0.048 },
  drift: { Surprise: [0.473, 0.2172, 0.2067], Revision: [0.058, 0.2216, 0.2833], Momentum: [0.590, 0.1841, 0.3459], wald: ["0.188", "0.169"], r2: 0.028 },
};
function Regression() {
  const [win, setWin] = useState("short");
  const [cl, setCl] = useState(1);
  const C = COEF[win];
  const c = useCompact();
  const W = c ? 370 : 560, H = 236, L = c ? 84 : 100, R = c ? 14 : 24, X0 = -0.8, X1 = 1.6;
  const sx = v => L + (v - X0) / (X1 - X0) * (W - L - R);
  const rows = ["Surprise", "Revision", "Momentum"];
  return (
    <section className="cs-sec" id="reg">
      <Head n="03" eyebrow="Hypothesis 1" title="Head to head in one regression, the revision coefficient is zero"
        cap="Abnormal return on standardised surprise, 3-month revision and controls (size, book-to-market), with fiscal-quarter fixed effects. N = 3,345. Bars are 95% confidence intervals."
        right={<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Seg value={win} onChange={setWin} options={[["short", "3-day CAR[−1,+1]"], ["drift", "Drift CAR[+2,+60]"]]} />
          <Seg value={String(cl)} onChange={k => setCl(+k)} options={[["1", "Firm SEs"], ["2", "Two-way SEs"]]} />
        </div>} />
      <div className="cs-grid2">
        <Reveal>
          <div className="cs-card">
            <div className="cs-eyebrow">Effect of a 1 SD move, percentage points</div>
            <div className="cs-scroll" style={{ "--minw": "100%", marginTop: 12 }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Surprise ${C.Surprise[0]} pp, revision ${C.Revision[0]} pp per standard deviation`}>
                {[-0.5, 0, 0.5, 1, 1.5].map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={10} y2={H - 30} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.4)"} strokeWidth={v ? 1 : 1.6} /><text x={sx(v)} y={H - 8} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{v > 0 ? "+" + v : v}</text></g>)}
                {rows.map((r, i) => {
                  const [b, ...se] = C[r], s = se[cl - 1], y = 44 + i * 62, sig = Math.abs(b / s) > 1.96;
                  const col = r === "Surprise" ? BLUE : r === "Revision" ? RED : "#8a8f98";
                  return (
                    <g key={r}>
                      <text x={2} y={y + 5} fontSize="15" fontWeight="600" fill="#1D222E">{r}</text>
                      <motion.line initial={false} animate={{ x1: sx(b - 1.96 * s), x2: sx(b + 1.96 * s) }} transition={{ type: "spring", stiffness: 90, damping: 16 }} y1={y} y2={y} stroke={col} strokeWidth="10" strokeLinecap="round" opacity=".28" />
                      <motion.circle initial={false} animate={{ cx: sx(b) }} transition={{ type: "spring", stiffness: 90, damping: 16 }} cy={y} r="9" fill={col} stroke="#1D222E" strokeWidth="2" />
                      <motion.text initial={false} animate={{ x: sx(b) }} transition={{ type: "spring", stiffness: 90, damping: 16 }} y={y - 17} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#1D222E" paintOrder="stroke" stroke="#fff" strokeWidth="5">{sgn(b, 2)} pp{sig ? "" : ", n.s."}</motion.text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">Wald test · revision = surprise</div>
            <AnimatePresence mode="wait">
              <motion.div key={win + cl} className="cs-big num" style={{ color: win === "short" ? "#E5574F" : "#8a8f98" }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>p {C.wald[cl - 1].startsWith("<") ? "" : "= "}{C.wald[cl - 1]}</motion.div>
            </AnimatePresence>
            <div style={{ font: "400 16px/1.55 var(--sans)", color: "var(--ink2)", marginTop: 6 }}>
              {win === "short" ? <>At announcement the two effects are clearly different: surprise wins.</> : <>Over the drift window neither is sharply estimated; on the 2018–2023 sub-sample the test rejects (p = 0.039).</>}
            </div>
            <div className="cs-kv">
              <span>Surprise–revision correlation</span><b>0.074</b>
              <span>R²</span><b>{C.r2.toFixed(3)}</b>
              <span>Verdict on H1</span><b style={{ color: "#E5574F" }}>not supported</b>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 4 · prices lead analysts ────────────────────────────────────── */
const WINDOWS = [["5 days before", 60.8, "perm .001", 1], ["Day −2", 12.8, "p .017", 0], ["Day −1", 22.2, "perm .016", 1], ["Revision day", 19.6, "Holm .041", 1], ["Day +1", 6.9, "n.s.", 0], ["Day +2", 4.4, "n.s.", 0], ["Days +1 to +5", 27.9, "Holm .099", 0], ["Days +1 to +20", 26.3, "n.s.", 0]];
const COVER = {
  pre5: ["5 days before", 79.4, 47.9, "p = 0.17"], t0: ["Revision day", 22.0, 17.7, "p = 0.74"],
  post5: ["Days +1 to +5", 59.3, 6.1, "p = 0.036"], post20: ["Days +1 to +20", 85.0, -15.3, "p = 0.071"],
};
function Lead() {
  const [d, setD] = useState(0);
  const [cv, setCv] = useState("post5");
  const U = DATA.h3.UP, Dn = DATA.h3.DOWN;
  const c = useCompact();
  const W = c ? 380 : 760, H = 330, L = c ? 38 : 46, R = c ? 94 : 96, T = 16, B = 34;
  const sx = x => L + (x + 5) / 25 * (W - L - R), sy = v => T + (122 - v) / 202 * (H - T - B);
  const pts = a => a.map(([m], i) => `${sx(i - 5).toFixed(1)},${sy(m).toFixed(1)}`);
  const band = a => "M" + a.map(([m, s], i) => `${sx(i - 5).toFixed(1)},${sy(m + 1.96 * s).toFixed(1)}`).join("L") + "L" + a.map(([m, s], i) => [i, m, s]).reverse().map(([i, m, s]) => `${sx(i - 5).toFixed(1)},${sy(m - 1.96 * s).toFixed(1)}`).join("L") + "Z";
  const i = d + 5;
  const C = COVER[cv], mx = 90;
  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W;
    setD(clamp(Math.round((x - L) / (W - L - R) * 25 - 5), -5, 20));
  };
  return (
    <section className="cs-sec" id="lead">
      <Head n="04" eyebrow="Hypothesis 3 · event study" title="Around 5,012 dated revisions, the price moves before the analyst does"
        cap="Cumulative abnormal return from 5 days before to 20 days after the day the consensus forecast changes. 2,072 upgrades, 2,940 downgrades, 325 firms. Bands are 95% confidence intervals, firm-clustered." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "100%" }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Upgrades rise 44 basis points before the revision day; downgrades fall 13" onMouseMove={onMove} style={{ cursor: "crosshair" }}>
              <rect x={sx(-5)} y={T} width={sx(0) - sx(-5)} height={H - T - B} fill="rgba(250,177,160,.28)" />
              <text x={sx(-2.5)} y={T + 17} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#1D222E">{c ? "Before" : "Before the revision"}</text>
              {[-60, -30, 0, 30, 60, 90].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.35)"} /><text x={L - 8} y={sy(v) + 4.5} textAnchor="end" fontSize="12.5" fill="rgba(29,34,46,.76)">{v > 0 ? "+" + v : v}</text></g>)}
              {[-5, 0, 5, 10, 15, 20].map(x => <text key={x} x={sx(x)} y={H - 12} textAnchor="middle" fontSize="12.5" fill="rgba(29,34,46,.76)">{x > 0 ? "+" + x : x}</text>)}
              <path d={band(U)} fill="rgba(28,92,171,.12)" />
              <path d={band(Dn)} fill="rgba(184,48,47,.12)" />
              <line x1={sx(0)} x2={sx(0)} y1={T} y2={H - B} stroke="#1D222E" strokeWidth="1.6" />
              <motion.polyline points={pts(U).join(" ")} fill="none" stroke={BLUE} strokeWidth="3.2" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
              <motion.polyline points={pts(Dn).join(" ")} fill="none" stroke={RED} strokeWidth="3.2" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
              <text x={W - R + 8} y={sy(U[25][0]) + 4} fontSize="13.5" fontWeight="600" fill={BLUE}>Upgrades</text>
              <text x={W - R + 8} y={sy(Dn[25][0]) + 4} fontSize="13.5" fontWeight="600" fill={RED}>Downgrades</text>
              <line x1={sx(d)} x2={sx(d)} y1={T} y2={H - B} stroke="#1D222E" strokeWidth="1.2" strokeDasharray="4 3" />
              <circle cx={sx(d)} cy={sy(U[i][0])} r="6" fill={BLUE} stroke="#1D222E" strokeWidth="1.5" />
              <circle cx={sx(d)} cy={sy(Dn[i][0])} r="6" fill={RED} stroke="#1D222E" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="rv-read">
            <span className="d num">Day {d > 0 ? "+" + d : d}</span>
            <span><i style={{ background: BLUE }} />Upgrades <b className="num">{sgn(U[i][0], 1)} bps</b></span>
            <span><i style={{ background: RED }} />Downgrades <b className="num">{sgn(Dn[i][0], 1)} bps</b></span>
            <span className="sp">Gap <b className="num">{sgn(U[i][0] - Dn[i][0], 1)} bps</b></span>
          </div>
        </div>
      </Reveal>
      <div className="cs-grid2" style={{ marginTop: 20 }}>
        <Reveal>
          <div className="cs-card">
            <div className="cs-eyebrow" style={{ marginBottom: 10 }}>Upgrade − downgrade gap by window (bps)</div>
            <div className="cs-dept">
              {WINDOWS.map(([l, v, p, strong]) => (
                <button key={l} style={{ gridTemplateColumns: "112px 1fr 142px", cursor: "default" }}>
                  <span>{l}</span>
                  <span className="trk"><motion.span className="fill" style={{ background: strong ? "#fab1a0" : "rgba(29,34,46,.18)", border: strong ? "1.5px solid #1D222E" : 0 }} initial={{ width: 0 }} whileInView={{ width: `${v / 65 * 100}%` }} viewport={{ once: true }} transition={{ duration: .8 }} /></span>
                  <span className="v" style={{ textAlign: "left" }}>{v.toFixed(1)} · <span style={{ fontWeight: 600, color: "var(--ink3)" }}>{p}</span></span>
                </button>
              ))}
            </div>
            <div className="cs-note">Holm correction across the pre-registered windows; permutation tests shuffle upgrade/downgrade labels within dates.</div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card">
            <div className="cs-eyebrow">Who still drifts after the revision?</div>
            <div style={{ margin: "10px 0 14px" }}><Seg value={cv} onChange={setCv} options={Object.entries(COVER).map(([k, v]) => [k, v[0].replace("Days ", "").replace("Revision day", "Day 0").replace("5 days before", "Pre-5")])} /></div>
            {[["Firms with 1–2 analysts", C[1], "#fab1a0"], ["Firms with 3+ analysts", C[2], "#1D222E"]].map(([l, v, c]) => (
              <div key={l} style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", font: "500 15.5px var(--sans)" }}><span>{l}</span><b className="num">{sgn(v, 1)} bps</b></div>
                <div style={{ height: 18, background: "rgba(29,34,46,.06)", borderRadius: 6, position: "relative", marginTop: 4 }}>
                  <div style={{ position: "absolute", left: "15%", top: -3, bottom: -3, width: 2, background: "rgba(29,34,46,.4)" }} />
                  <motion.div initial={false} animate={{ left: v >= 0 ? "15%" : `${15 + v / mx * 85}%`, width: `${Math.abs(v) / mx * 85}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }}
                    style={{ position: "absolute", top: 0, bottom: 0, background: c, border: "1.5px solid #1D222E", borderRadius: 5 }} />
                </div>
              </div>
            ))}
            <div style={{ font: "600 16px var(--sans)", marginTop: 18 }}>Difference {C[3]}</div>
            <div className="cs-note">After the revision, prices only keep catching up in thinly covered firms, where information spreads slowly.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 5 · stress tests ───────────────────────────────────────────── */
// h4_sensitivity.csv: Revision × Momentum interaction under every definition (firm-clustered)
const H4 = [
  ["Memo definitions (pre-registered)", "price-scaled", "quarter", "vol-scaled", "Full", 0.34, 0.737, true],
  ["", "price-scaled", "quarter", "raw 12-1", "Full", 1.12, 0.261],
  ["", "price-scaled", "sector × month", "raw 12-1", "Full", 1.61, 0.108],
  ["", "% change", "quarter", "vol-scaled", "Full", 0.74, 0.457],
  ["", "% change", "quarter", "raw 12-1", "Full", 1.62, 0.106],
  ["", "% change", "sector × month", "vol-scaled", "Full", 0.25, 0.799],
  ["", "% change", "sector × month", "raw 12-1", "Full", 2.40, 0.017],
  ["", "% change", "sector × month", "raw 12-1", "2018–21", 2.79, 0.005],
  ["", "price-scaled", "quarter", "vol-scaled", "2018–21", 0.07, 0.946],
  ["", "% change", "sector × month", "raw 12-1", "2022–26", 0.33, 0.739],
  ["", "price-scaled", "quarter", "vol-scaled", "2022–26", 0.17, 0.862],
];
const SECT = [["Consumer Cyclicals", 0.834, 0.068], ["Energy", 0.498, 0.363], ["Other", 0.392, 0.923], ["Basic Materials", 0.338, 0.167], ["Utilities", 0.052, 0.936], ["Financials", -0.246, 0.651], ["Industrials", -1.022, 0.119], ["Healthcare", -1.714, 0.122], ["Consumer Non-Cyc.", -2.388, 0.154], ["Technology", -2.640, 0.112]];

function SpecGrid() {
  const [sel, setSel] = useState(6);
  const W = 900, rowH = 32, T = 34, H = T + H4.length * rowH + 30, L = 500, R = 30, X1 = 3.2;
  const CX = [12, 128, 262, 380];
  const sx = t => L + t / X1 * (W - L - R);
  const r = H4[sel];
  return (
    <div className="cs-card">
      <div className="cs-eyebrow">Hypothesis 4 · revision × momentum, 11 ways</div>
      <div className="cs-scroll" style={{ "--minw": "780px" }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Interaction t-statistics under 11 definitions; significant only with raw momentum and sector-month standardisation">
          <rect x={sx(1.96)} y={T - 8} width={sx(X1) - sx(1.96)} height={H4.length * rowH + 8} fill="rgba(250,177,160,.25)" />
          <text x={sx(1.96) + 4} y={T - 14} fontSize="13" fontWeight="600" fill="#1D222E">Significant (|t| &gt; 1.96)</text>
          {["Revision", "Standardised", "Momentum", "Years"].map((h, j) => <text key={h} x={CX[j]} y={T - 14} fontSize="13" fontWeight="600" fill="rgba(29,34,46,.76)">{h}</text>)}
          {H4.map((row, k) => {
            const y = T + 8 + k * rowH, on = k === sel, sig = row[6] < 0.05;
            return (
              <g key={k} onClick={() => setSel(k)} onMouseEnter={() => setSel(k)} style={{ cursor: "pointer" }}>
                <rect x={2} y={y - 12} width={W - 4} height={rowH - 4} rx="6" fill={on ? "rgba(250,177,160,.35)" : row[7] ? "rgba(29,34,46,.04)" : "transparent"} />
                {[row[1], row[2], row[3], row[4]].map((c, j) => <text key={j} x={CX[j]} y={y + 5} fontSize="14" fontWeight={on ? 700 : 400} fill="#1D222E">{c}</text>)}
                <line x1={sx(0)} x2={sx(row[5])} y1={y} y2={y} stroke="rgba(29,34,46,.25)" strokeWidth="2" />
                <circle cx={sx(row[5])} cy={y} r={on ? 8 : 6} fill={sig ? "#E5574F" : row[7] ? "#1D222E" : "#c9c4bb"} stroke="#1D222E" strokeWidth="1.3" />
              </g>
            );
          })}
          {[0, 1, 2, 3].map(t => <text key={t} x={sx(t)} y={H - 8} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{t}</text>)}
          <text x={sx(0) - 10} y={H - 8} textAnchor="end" fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)">t-stat</text>
        </svg>
      </div>
      <div className="cs-kv" style={{ marginTop: 4 }}>
        <span>Selected</span><b>{r[7] ? "pre-registered spec" : `${r[1]} · ${r[2]} · ${r[3]} · ${r[4]}`}</b>
        <span>t · p</span><b style={{ color: r[6] < 0.05 ? "#E5574F" : undefined }}>{r[5].toFixed(2)} · {r[6].toFixed(3)}</b>
      </div>
      <div className="cs-note">The exploratory effect needs raw momentum, one particular revision scaling and the 2018–21 years. Scaling momentum by volatility removes it every time, so the paper reports it as null.</div>
    </div>
  );
}

const FM_CUM = DATA.fm.reduce((acc, [, v]) => [...acc, (acc.length ? acc[acc.length - 1] : 0) + v], []);

function Stress() {
  const [tab, setTab] = useState("h4");
  const fm = DATA.fm;
  const cum = FM_CUM;
  const W = 680, H = 240, L = 40, R = 16, T = 14, B = 30;
  const sx = i => L + i / (fm.length - 1) * (W - L - R);
  const sy = v => T + (50 - v) / 63 * (H - T - B);
  return (
    <section className="cs-sec" id="stress">
      <Head n="05" eyebrow="Robustness" title="Try to break every result before a reviewer does"
        cap="The checks are run and reported even when they weaken the story."
        right={<Seg value={tab} onChange={setTab} options={[["h4", "Momentum interaction"], ["sector", "By sector"], ["fm", "Momentum premium"]]} />} />
      <Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .25 }}>
            {tab === "h4" && <SpecGrid />}
            {tab === "sector" && (
              <div className="cs-card">
                <div className="cs-eyebrow">Hypothesis 2 · revision effect on 60-day drift, by TRBC sector (pp per SD)</div>
                <div className="cs-dept" style={{ marginTop: 12 }}>
                  {SECT.map(([s, b, p]) => (
                    <button key={s} style={{ gridTemplateColumns: "180px 1fr 118px", cursor: "default" }}>
                      <span>{s}</span>
                      <span className="trk" style={{ background: "transparent" }}>
                        <span style={{ position: "absolute", left: "76%", top: -2, bottom: -2, width: 2, background: "rgba(29,34,46,.4)" }} />
                        <motion.span className="fill" style={{ left: b >= 0 ? "76%" : `${76 + b / 3.2 * 76}%`, background: p < 0.1 ? "#fab1a0" : "rgba(29,34,46,.2)" }} initial={{ width: 0 }} whileInView={{ width: `${Math.abs(b) / 3.2 * 76}%` }} viewport={{ once: true }} transition={{ duration: .7 }} />
                      </span>
                      <span className="v" style={{ textAlign: "left" }}>{sgn(b, 2)} · <span style={{ fontWeight: 600, color: "var(--ink3)" }}>p {p.toFixed(2)}</span></span>
                    </button>
                  ))}
                </div>
                <div className="cs-kv"><span>Joint test, equal slopes</span><b>p = 0.122 firm-clustered · 0.029 two-way</b><span>Any single sector at 5%</span><b>none</b></div>
                <div className="cs-note">Weak and mixed: reported as such, not as a sector story.</div>
              </div>
            )}
            {tab === "fm" && (
              <div className="cs-card">
                <div className="cs-eyebrow">Fama–MacBeth · 101 monthly cross-sections, ~437 firms each</div>
                <div className="cs-scroll" style={{ "--minw": "600px" }}>
                  <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Monthly momentum premium; cumulative sum rises to about 45 percent over 101 months">
                    {[0, 10, 20, 30, 40, 50].map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke={v ? "rgba(29,34,46,.07)" : "rgba(29,34,46,.35)"} /><text x={L - 6} y={sy(v) + 4} textAnchor="end" fontSize="12" fill="rgba(29,34,46,.76)">{v}%</text></g>)}
                    {fm.map(([, v], i) => <rect key={i} x={sx(i) - 2} y={v >= 0 ? sy(v * 3) : sy(0)} width="4" height={Math.abs(sy(v * 3) - sy(0))} fill={v >= 0 ? "rgba(28,92,171,.35)" : "rgba(184,48,47,.35)"} />)}
                    <motion.polyline points={cum.map((c, i) => `${sx(i)},${sy(c)}`).join(" ")} fill="none" stroke="#1D222E" strokeWidth="2.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
                    {[0, 23, 47, 71, 95].map(i => <text key={i} x={sx(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="rgba(29,34,46,.76)">{fm[i][0].slice(0, 4)}</text>)}
                  </svg>
                </div>
                <div className="cs-kv"><span>Premium per 1 SD of momentum</span><b>+0.44% a month · Newey–West t = 5.09</b><span>Size · book-to-market</span><b>both insignificant</b></div>
                <div className="cs-note">Bars: monthly premium (scaled ×3 for visibility). Line: cumulative premium. The momentum control in the main regressions behaves as theory says.</div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          <div className="cs-ins"><b className="num">3.27 → 1.83</b><span>t of the revision-day effect, full sample vs 2018–23 only; it stays positive in all 6 variants</span></div>
          <div className="cs-ins"><b className="num">0.38</b><span>t of the post-revision drift in firms with 3+ analysts: the drift is a thin-coverage effect</span></div>
          <div className="cs-ins"><b className="num">5</b><span>held-back checks (sub-samples, first revision per quarter, no 2020) saved for the final paper</span></div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 6 · role ───────────────────────────────────────────────────── */
function Role() {
  return (
    <section className="cs-sec" id="role">
      <Head n="06" eyebrow="My part" title="Data collection and every number in the analysis" />
      <Reveal>
        <div className="gl-role">
          <div className="cs-ins"><b className="num">857</b><span>firms pulled through an automated, resumable LSEG pipeline with checkpoints and logs</span></div>
          <div className="cs-ins"><b className="num">18</b><span>half-yearly AMFI lists turned into a point-in-time index universe</span></div>
          <div className="cs-ins"><b className="num">14</b><span>numbered scripts rebuild every panel, table and figure from the raw pulls</span></div>
          <div className="cs-ins"><b className="num">4</b><span>hypotheses tested exactly as committed in the design memo, nulls included</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <div className="cs-stack" style={{ marginTop: 0 }}>
            {["Python", "pandas", "statsmodels", "LSEG / Refinitiv API", "Event studies", "Fixed-effects panels", "Two-way clustering", "Wald tests", "Permutation tests", "Holm correction", "Fama–MacBeth", "Newey–West"].map(s => <span key={s}>{s}</span>)}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>Association</b>Event studies show timing, not why analysts lag.</div>
          <div className="cs-limit"><b>Prices</b>Not dividend-adjusted; abnormal returns are against the Nifty 500.</div>
          <div className="cs-limit"><b>Sectors</b>TRBC sectors are today’s, not point-in-time.</div>
          <div className="cs-limit"><b>In progress</b>Final paper due December 2026; numbers may be refined.</div>
        </div>
      </Reveal>
    </section>
  );
}

export default function RevisionProject({ onBack }) {
  const [sort, setSort] = useAutoCycle(SORTS, 4200);
  return (
    <div className="cs rv">
      <TopBar title="Analyst Revisions vs Earnings Surprises" onBack={onBack} links={[["data", "Data"], ["race", "Earnings"], ["reg", "Regression"], ["lead", "Revisions"], ["stress", "Robustness"], ["role", "My part"]]} />
      <div className="cs-wrap">
        <Hero sort={sort} setSort={setSort} />
        <Universe />
        <QuintileRace />
        <Regression />
        <Lead />
        <Stress />
        <Role />
        <Foot title="Analyst Revisions vs Earnings Surprises" onBack={onBack} />
      </div>
    </div>
  );
}
