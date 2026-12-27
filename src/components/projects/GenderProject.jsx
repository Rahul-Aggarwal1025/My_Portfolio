import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clamp, mix, useCompact } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar, Foot } from "./ui";
import GS from "../../data/gender_states.json";
import "../../styles/sentiment.css";
import "../../styles/glucose.css";
import "../../styles/revision.css";
import "../../styles/looped.css";
import "../../styles/gender.css";

/* ─── Gender inequality in healthcare spending (DS3006 Advanced Statistics, Apr 2026)
   Model results: Final_Report.pdf, Tables 2–10. State map: raw shares from the cleaned
   Citizens Survey 2022–23 (data.csv), same variable definitions as the analysis notebooks. ─── */

const INK = "#1D222E", MINT = "#55efc4", CORAL = "#E5574F", CREAM = "#FBF3E2", TEAL = "#0E9F9A";

function useAutoCycle(keys, ms) {
  const [k, setK] = useState(keys[0]);
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setK(x => keys[(keys.indexOf(x) + 1) % keys.length]), ms); return () => clearInterval(id); }, [auto, keys, ms]);
  return [k, v => { setAuto(false); setK(v); }];
}

/* ─── 0 · hero: the two hurdles ───────────────────────────────────── */
const HURDLE = {
  opd: { name: "Outpatient", h1: [0.74, "+0.74 pp", "p = 0.011"], h2: [-4.8, "−4.8%", "p = 0.001"], txt: "Women are slightly more likely to visit a clinic, yet less is spent on them once they are there." },
  ipd: { name: "Inpatient", h1: [-1.82, "−1.82 pp", "p < 0.001"], h2: [-7.1, "−7.1%", "p = 0.001"], txt: "For hospital care women lose at both gates: fewer are admitted, and less is spent on those who are." },
};
function Gate({ label, sub, v, txt, p, max }) {
  const w = Math.abs(v) / max * 50;
  return (
    <div className="gg-gate">
      <div className="gg-gate-l"><b>{label}</b><span>{sub}</span></div>
      <div className="gg-gate-bar">
        <span className="mid" />
        <motion.i initial={false} animate={{ left: v < 0 ? `${50 - w}%` : "50%", width: `${w}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ background: v < 0 ? CORAL : MINT }} />
      </div>
      <div className="gg-gate-v"><b className="num" style={{ color: v < 0 ? "#c2362e" : "#087a5f" }}>{txt}</b><span>{p}</span></div>
    </div>
  );
}
function Hero({ k, setK }) {
  const H = HURDLE[k];
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />Completed · Apr 2026</span>
            <span>Applied econometrics · health economics · India</span>
          </div>
          <h1 className="cs-h1">Who gets <span>less care?</span></h1>
          <p className="cs-lede">In a national survey of <b>50,217 people</b>, less is spent on women once they reach care, and <b>up to half of that gap</b> has no observable explanation.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> · from raw survey data to the final report · DS3006 Advanced Statistics, Plaksha University</div>
        </div>
        <div className="cs-flip">
          <div className="cs-flip-tabs">{Object.entries(HURDLE).map(([kk, h]) => <button key={kk} className={k === kk ? "on" : ""} onClick={() => setK(kk)}>{h.name} care</button>)}</div>
          <div className="cs-eyebrow" style={{ margin: "4px 0 2px" }}>Women vs men · after income, education, insurance, caste and state</div>
          <Gate label="Gate 1" sub="gets any care" v={H.h1[0]} txt={H.h1[1]} p={H.h1[2]} max={8} />
          <Gate label="Gate 2" sub="spend once in care" v={H.h2[0]} txt={H.h2[1]} p={H.h2[2]} max={8} />
          <AnimatePresence mode="wait">
            <motion.div key={k} className="cs-flip-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{H.txt}</motion.div>
          </AnimatePresence>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={50217} /></b><span>people surveyed</span></div>
        <div className="cs-stat"><b><CountUp to={125} /></b><span>districts</span></div>
        <div className="cs-stat"><b><CountUp to={29} /></b><span>states and UTs</span></div>
        <div className="cs-stat"><b><CountUp to={12} /></b><span>robustness checks</span></div>
      </div>
    </>
  );
}

/* ─── 1 · the raw picture ─────────────────────────────────────────── */
// Table 2: men vs women, % (t-tests / chi-square)
const BAL = [
  ["High education", 31.0, 22.8, "***"], ["Any health insurance", 29.1, 24.6, "***"], ["Used outpatient care", 83.7, 84.1, "ns"],
  ["Admitted to hospital", 41.9, 38.7, "***"], ["Public clinic (outpatient)", 52.4, 47.8, "***"], ["Public hospital (inpatient)", 79.4, 76.2, "***"],
  ["Decides on own care", 87.6, 87.7, "ns"], ["SC/ST caste", 38.0, 41.0, "***"],
];
function RawPicture() {
  const [hz, setHz] = useState("ipd");
  const [hov, setHov] = useState(1);
  const c = useCompact();
  const W = c ? 360 : 600, rowH = c ? 50 : 38, T = 30, L = c ? 18 : 196, Rr = c ? 18 : 26, H = T + BAL.length * rowH + 26;
  const sx = v => L + v / 100 * (W - L - Rr);
  const zero = hz === "opd" ? 16.1 : 59.2;
  const b = BAL[hov];
  return (
    <section className="cs-sec" id="raw">
      <Head n="01" eyebrow="The raw picture" title="Men and women differ before any model is run, so the model has to control for it"
        cap="Men are older, better educated and more often insured. Hover a row. Grey rows show no significant difference." />
      <div className="cs-grid2">
        <Reveal>
          <div className="cs-card">
            <div className="cs-scroll" style={{ "--minw": "100%" }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Dumbbell chart of men's and women's shares on eight characteristics">
                {[0, 25, 50, 75, 100].map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={T - 8} y2={H - 22} stroke="rgba(29,34,46,.07)" /><text x={sx(v)} y={H - 5} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{v}%</text></g>)}
                <circle cx={L} cy={9} r="6" fill={INK} /><text x={L + 12} y={14} fontSize="14" fontWeight="600" fill={INK}>Men</text>
                <circle cx={L + 64} cy={9} r="6" fill={MINT} stroke={INK} /><text x={L + 76} y={14} fontSize="14" fontWeight="600" fill={INK}>Women</text>
                {BAL.map(([l, m, f, s], i) => {
                  const y0 = T + i * rowH, y = c ? y0 + 34 : y0 + rowH / 2, ns = s === "ns", on = i === hov;
                  return (
                    <g key={l} onMouseEnter={() => setHov(i)} onClick={() => setHov(i)} style={{ cursor: "pointer" }}>
                      <rect x={0} y={y0 + 2} width={W} height={rowH - 4} rx="6" fill={on ? "#DDFBF2" : "transparent"} />
                      <text x={8} y={c ? y0 + 19 : y + 5} fontSize="14" fontWeight={on ? 700 : 500} fill={ns ? "rgba(29,34,46,.76)" : INK}>{l}</text>
                      <line x1={sx(Math.min(m, f))} x2={sx(Math.max(m, f))} y1={y} y2={y} stroke={ns ? "#c9c4bb" : INK} strokeWidth="3" />
                      <motion.circle initial={{ cx: sx(50) }} whileInView={{ cx: sx(m) }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .05 }} cy={y} r="7" fill={ns ? "#c9c4bb" : INK} />
                      <motion.circle initial={{ cx: sx(50) }} whileInView={{ cx: sx(f) }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .05 }} cy={y} r="7" fill={ns ? "#e8f7f2" : MINT} stroke={INK} strokeWidth="1.5" />
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="rv-read"><span className="d">{b[0]}</span><span>Men <b className="num">{b[1]}%</b></span><span>Women <b className="num">{b[2]}%</b></span><span className="sp">{b[3] === "ns" ? "no significant difference" : "p < 0.01"}</span></div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">Why a two-part (hurdle) model</div>
            <div style={{ margin: "10px 0" }}><Seg value={hz} onChange={setHz} options={[["opd", "Outpatient"], ["ipd", "Inpatient"]]} /></div>
            <div className="gg-zero">
              <motion.i initial={false} animate={{ width: `${zero}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }}><span>₹0</span></motion.i>
              <span className="pos">spent something</span>
            </div>
            <div className="cs-big num" style={{ marginTop: 8 }}>{zero}%</div>
            <div style={{ font: "400 16px/1.55 var(--sans)", color: "var(--ink2)" }}>of people report zero {hz === "opd" ? "outpatient" : "inpatient"} spending. One ordinary regression would mix “did they get care?” with “how much was spent?”.</div>
            <div className="cs-kv">
              <span>Part 1 · probit</span><b>did they get any care?</b>
              <span>Part 2 · log-OLS (HC3)</span><b>how much, if they did?</b>
              <span>Controls</span><b>income, education, insurance, caste, age, 28 state FEs</b>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 2 · Oaxaca–Blinder ──────────────────────────────────────────── */
const OB = {
  "opd-all": ["Outpatient · all", -0.0285, { Male: 37.8, Female: 57.5, Pooled: 41.7 }],
  "opd-urban": ["Outpatient · urban", 0.0953, { Male: 37.9 }],
  "opd-rural": ["Outpatient · rural", -0.0801, { Male: 48.1 }],
  "ipd-all": ["Inpatient · all", 0.2300, { Male: 19.9, Female: -3.4, Pooled: 10.3 }],
  "ipd-urban": ["Inpatient · urban", 0.2678, { Male: 24.5 }],
  "ipd-rural": ["Inpatient · rural", 0.2134, { Male: 18.3 }],
};
function Decomp() {
  const [c, setC] = useState("opd-rural");
  const [ref, setRef] = useState("Male");
  const [name, raw, refs] = OB[c];
  const rf = refs[ref] != null ? ref : "Male";
  const u = refs[rf], e = 100 - u;
  return (
    <section className="cs-sec" id="decomp">
      <Head n="02" eyebrow="Oaxaca–Blinder decomposition" title="How much of the gap do differences in income, insurance and caste explain?"
        cap="The decomposition splits the gender gap in log spending into a part explained by different characteristics and a part left over: the same characteristics rewarded differently for women." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-ctrl">
            <div><label>Sample</label><br /><div className="cs-chips" style={{ marginTop: 4 }}>{Object.entries(OB).map(([k, v]) => <button key={k} className={`cs-chip ${c === k ? "on" : ""}`} onClick={() => setC(k)}>{v[0]}</button>)}</div></div>
            <div><label>Reference group</label><br /><div style={{ marginTop: 4 }}><Seg value={rf} onChange={setRef} options={["Male", "Female", "Pooled"].filter(x => refs[x] != null).map(x => [x, x])} /></div></div>
          </div>
          <div className="gg-ob">
            <motion.div className="ex" initial={false} animate={{ width: `${clamp(e, 0, 100)}%` }} transition={{ type: "spring", stiffness: 80, damping: 16 }}><b className="num">{e.toFixed(1)}%</b><span>explained</span></motion.div>
            <motion.div className="un" initial={false} animate={{ width: `${clamp(u, 0, 100)}%` }} transition={{ type: "spring", stiffness: 80, damping: 16 }}>{u > 8 && <><b className="num">{u.toFixed(1)}%</b><span>unexplained</span></>}</motion.div>
          </div>
          <div className="rv-read" style={{ marginTop: 14 }}>
            <span className="d">{name}</span>
            <span>Raw gap <b className="num">{raw > 0 ? "+" : "−"}{Math.abs(raw).toFixed(4)}</b> log points (men − women)</span>
            <span className="sp">Unexplained <b className="num">{u.toFixed(1)}%</b>{u < 0 ? " · over-explained" : ""}</span>
          </div>
          <div className="cs-note">Unexplained parts tested with bootstrapped standard errors; all significant under the male reference. The male, female and pooled references bound the outpatient residual between 38% and 58%.</div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          <div className="cs-ins"><b className="num" style={{ color: CORAL }}>48.1%</b><span>of the rural outpatient gap is left unexplained, the highest of any sample</span></div>
          <div className="cs-ins"><b className="num">72.4%</b><span>of the explained inpatient gap is one variable: men use cheaper public hospitals more</span></div>
          <div className="cs-ins"><b className="num">−3.4 → 19.9%</b><span>the inpatient residual depends on the reference group, so it is reported as a range, not one number</span></div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 3 · public vs private receipts ──────────────────────────────── */
const REC = { pub: ["Public clinic", 813.05, 722.21, "−15.8%", "p < 0.001", "p = 0.59", "21,092"], pri: ["Private clinic", 2469.36, 2287.08, "−0.2%", "p = 0.927 · n.s.", "p = 0.19", "20,737"] };
function Receipts() {
  const [f, setF] = useState("pub");
  return (
    <section className="cs-sec" id="where">
      <Head n="03" eyebrow="Where the gap lives" title="In public clinics women’s bills are 15.8% smaller. In private clinics, no gap"
        cap="If women simply preferred cheaper care, the gap would show up in private clinics too. It doesn’t, and quality scores are equal in both, which points to provider behaviour in the public system."
        right={<Seg value={f} onChange={setF} options={[["pub", "Public clinic"], ["pri", "Private clinic"]]} />} />
      <Reveal>
        <div className="gg-receipts">
          {Object.entries(REC).map(([k, [t, m, w, g, p, q, n]]) => (
            <div key={k} className={`gg-rec ${f === k ? "on" : ""}`} onClick={() => setF(k)}>
              <div className="top"><b>{t}</b><span>outpatient visit · mean out-of-pocket</span></div>
              {[["Men", m], ["Women", w]].map(([who, v]) => (
                <div key={who} className="line"><span>{who}</span><span className="dots" /><b className="num">₹{v.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b></div>
              ))}
              <div className="line tot"><span>Gap after controls</span><span className="dots" /><b className="num" style={{ color: g === "−0.2%" ? INK : CORAL }}>{g}</b></div>
              <div className="meta"><span>{p}</span><span>quality gap {q}</span><span>n = {n}</span></div>
              <div className={`stamp ${g === "−0.2%" ? "ok" : "bad"}`}>{g === "−0.2%" ? "NO GAP" : "GAP"}</div>
            </div>
          ))}
        </div>
      </Reveal>
      <div className="cs-note" style={{ textAlign: "center", maxWidth: "none" }}>OLS on log outpatient spending within each facility type, with income, insurance, caste and state controls. Still significant when restricted to ages 25–55.</div>
    </section>
  );
}

/* ─── 4 · the missing-women atlas ─────────────────────────────────── */
const SCHEMES = [["Ayushman Bharat", 20.34, 17.32, 648], ["State scheme", 10.32, 8.63, 358], ["Private insurance", 7.59, 5.42, 460], ["Any insurance", 29.14, 24.59, 995]];
const METRICS = [["gap", "Coverage gap"], ["miss", "Missing women"], ["fem", "Women covered"]];
function Atlas() {
  const [metric, setMetric] = useState("gap");
  const [sel, setSel] = useState("Uttar Pradesh");
  const [tip, setTip] = useState(null);
  const wrapRef = useRef(null);
  const G = GS.geo, S = GS.states;
  const val = id => { const r = S[id]; if (!r) return null; return metric === "gap" ? r.im - r.if : metric === "miss" ? r.miss : r.if; };
  const color = v => {
    if (v == null) return "#ECE8DF";
    if (metric === "fem") return mix(CREAM, TEAL, clamp(v / 75, 0, 1));
    const sc = metric === "gap" ? 18 : 120;
    return v >= 0 ? mix(CREAM, CORAL, clamp(v / sc, 0, 1)) : mix(CREAM, "#6c5ce7", clamp(-v / sc, 0, 1));
  };
  const fmt = v => v == null ? "no data" : metric === "gap" ? `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(1)} pp` : metric === "miss" ? `${v > 0 ? "" : "−"}${Math.abs(Math.round(v))}` : `${v.toFixed(1)}%`;
  const ranked = Object.keys(S).map(id => [id, val(id)]).sort((a, b) => b[1] - a[1]);
  const mx = Math.max(...ranked.map(r => Math.abs(r[1])));
  const r = S[sel];
  const onMove = (e, id) => { const b = wrapRef.current.getBoundingClientRect(); setTip({ id, x: e.clientX - b.left, y: e.clientY - b.top }); };
  return (
    <section className="cs-sec" id="atlas">
      <Head n="04" eyebrow="The missing-women atlas" title="About 995 women in the sample are missing from health insurance"
        cap="If women were insured at the men’s rate, 995 more women in the sample would be covered; 648 of them under Ayushman Bharat, a scheme meant to be universal. The map breaks that gap down by state."
        right={<Seg value={metric} onChange={setMetric} options={METRICS} />} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-atlas">
            <div className="cs-map-wrap" ref={wrapRef} onMouseLeave={() => setTip(null)}>
              <svg viewBox={`0 0 ${G.w} ${G.h}`} className="cs-svg cs-map" role="img" aria-label="Map of India coloured by the gender gap in health-insurance coverage">
                <path d={G.outline} fill="none" stroke={INK} strokeWidth="2.2" />
                {G.states.map(s => (
                  <path key={s.id} d={s.d} className={`st ${sel === s.id ? "sel" : ""}`} fill={color(val(s.id))}
                    onMouseMove={e => onMove(e, s.id)} onClick={() => S[s.id] && setSel(s.id)} />
                ))}
              </svg>
              {tip && <div className="cs-tip" style={{ left: tip.x, top: tip.y }}><b>{tip.id}</b>{fmt(val(tip.id))} <span>{S[tip.id] ? `· ${S[tip.id].nf.toLocaleString("en-US")} women sampled` : "· not surveyed"}</span></div>}
              <div className="cs-legend">
                {metric === "fem" ? <><span>0%</span><span className="bar" style={{ background: `linear-gradient(90deg, ${CREAM}, ${TEAL})` }} /><span>75%</span></>
                  : <><span>women ahead</span><span className="bar" style={{ background: `linear-gradient(90deg, #6c5ce7, ${CREAM} 50%, ${CORAL})` }} /><span>women behind</span></>}
              </div>
            </div>
            <div>
              <div className="cs-state-title">{sel}</div>
              <div className="cs-state-sub">{r.nm.toLocaleString("en-US")} men · {r.nf.toLocaleString("en-US")} women sampled{r.nf < 200 ? " · small sample" : ""}</div>
              <div style={{ marginTop: 12 }}>
                {[["Men insured", r.im, INK], ["Women insured", r.if, MINT]].map(([l, v, c]) => (
                  <div key={l} className="ll-meter" style={{ gridTemplateColumns: "118px 1fr 58px" }}>
                    <span>{l}</span>
                    <div><motion.i initial={false} animate={{ width: `${v}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ background: c }} /></div>
                    <b className="num">{v.toFixed(1)}%</b>
                  </div>
                ))}
              </div>
              <div className="cs-kv"><span>Missing women here</span><b style={{ color: r.miss > 0 ? CORAL : "#6c5ce7" }}>{r.miss > 0 ? r.miss : `none (women ahead by ${Math.abs(r.miss)})`}</b></div>
              <div className="cs-eyebrow" style={{ marginTop: 14 }}>All {ranked.length} states · {METRICS.find(m => m[0] === metric)[1].toLowerCase()}</div>
              <div className="cs-rank">
                {ranked.map(([id, v], i) => (
                  <button key={id} className={sel === id ? "on" : ""} onClick={() => setSel(id)}>
                    <span className="rk">{i + 1}</span><span>{id}{S[id].nf < 200 ? " *" : ""}</span>
                    <span className="bk" style={{ width: `${Math.abs(v) / mx * 100}%`, background: color(v), border: "1px solid rgba(29,34,46,.35)" }} />
                    <span className="v">{fmt(v)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="cs-note">* Fewer than 200 women sampled. State figures are raw, unweighted shares from the survey sample (no controls), so read them as a map of where the gap sits, not as state-level estimates. National totals match the report: 29.14% vs 24.59%, 995 missing women, N = 49,994. Boundaries as drawn by the open map source; not authoritative.</div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card soft" style={{ marginTop: 16 }}>
          <div className="cs-eyebrow" style={{ marginBottom: 8 }}>By scheme · men vs women enrolled, and women missing at the men’s rate</div>
          {SCHEMES.map(([s, m, f, n]) => (
            <div key={s} className="gg-scheme">
              <span>{s}</span>
              <div>
                <motion.i initial={{ width: 0 }} whileInView={{ width: `${m / 30 * 100}%` }} viewport={{ once: true }} transition={{ duration: .8 }} style={{ background: INK }} />
                <motion.i initial={{ width: 0 }} whileInView={{ width: `${f / 30 * 100}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: .1 }} style={{ background: MINT }} />
              </div>
              <b className="num">{m}% vs {f}%</b>
              <em className="num">{n} missing</em>
            </div>
          ))}
          <div className="cs-note">Logit with income, education and caste controls: odds ratio for women 0.870 (p &lt; 0.001). It is not just a wealth effect.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 5 · ruling explanations out ─────────────────────────────────── */
const SUSPECTS = [
  ["Women have less say over their care", "87.7% vs 87.6% decide for themselves", "ruled out"],
  ["Women get lower-quality care", "quality 0.893 vs 0.887 (women higher)", "ruled out"],
  ["Gender penalty compounds with caste", "interactions p = 0.59 and 0.70", "not supported"],
  ["Women hit catastrophic costs more", "5.46% vs 5.58%, p = 0.61", "no difference"],
  ["Health information can’t reach women", "ASHA workers reach both equally (86.1% vs 85.9%)", "a channel that works"],
];
const ICC = [["A · empty model", 23.9], ["B · + individual controls", 24.2], ["C · + district averages", 23.6]];
function RuledOut() {
  return (
    <section className="cs-sec" id="mechanisms">
      <Head n="05" eyebrow="Mechanisms" title="Five common explanations checked. None accounts for the gap"
        cap="Autonomy is the explanation most often cited in the literature for low female health spending. In this data it does not hold up." />
      <div className="cs-mech">
        <Reveal>
          <div className="cs-card" style={{ height: "100%" }}>
            <div className="cs-test-h" style={{ gridTemplateColumns: "1fr 1fr 116px" }}><span>Explanation</span><span>Finding</span><span>Verdict</span></div>
            {SUSPECTS.map(([a, b, v]) => (
              <div key={a} className="cs-test" style={{ gridTemplateColumns: "1fr 1fr 116px" }}>
                <span style={{ fontWeight: 600 }}>{a}</span><span style={{ font: "400 15px/1.45 var(--sans)", color: "var(--ink2)" }}>{b}</span>
                <span className={`obs ${v === "a channel that works" ? "" : "x"}`} style={v === "a channel that works" ? { background: "#DDFBF2", color: "#0a5c47" } : undefined}>{v}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card" style={{ height: "100%" }}>
            <div className="cs-eyebrow">Multilevel models · share of outpatient spending variance between districts</div>
            {ICC.map(([l, v], i) => (
              <div key={l} className="ll-meter" style={{ gridTemplateColumns: "190px 1fr 58px", marginTop: 16 }}>
                <span>{l}</span>
                <div><motion.i initial={{ width: 0 }} whileInView={{ width: `${v / 30 * 100}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .15 }} style={{ background: i === 0 ? INK : MINT }} /></div>
                <b className="num">{v}%</b>
              </div>
            ))}
            <div className="cs-big num" style={{ marginTop: 14 }}>≈ 24%</div>
            <div style={{ font: "400 16px/1.55 var(--sans)", color: "var(--ink2)" }}>Adding who lives there, or what the district looks like on paper, barely moves it. Something local and unmeasured (provider norms, health workers, local politics) drives spending, so fixes need to be district by district.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 6 · 12 robustness checks ───────────────────────────────────── */
const CHECKS = [
  ["R1", "Probit without state fixed effects", "access +0.23 pp, n.s.", "−1.82 pp ***", "s", "Outpatient access effect needs the state structure"],
  ["R2", "Errors clustered by district", "−4.8%, p = 0.095", "−7.1%, p = 0.076", "w", "Direction holds, significance weakens"],
  ["R3", "Logit instead of probit", "same as probit", "p < 0.001", "s", "Estimator-invariant"],
  ["R4", "GLM Gamma instead of log-OLS", "−8.3% ***", "0.0%, n.s.", "w", "Inpatient gap depends on the model"],
  ["R5", "Rural vs urban split", "−3.4% / −6.6%", "−6.9% / −7.0%", "s", "Same direction everywhere"],
  ["R6", "Insured vs uninsured", "−7.0% / −4.1%", "−14.4% / n.s.", "s", "Insurance widens the inpatient gap"],
  ["R7", "Winsorise spending at 1% / 99%", "—", "coef −0.086, n.s.", "w", "Inpatient gap sensitive to extremes"],
  ["R8", "Ages 25–55 only", "public −15.1% ***", "—", "s", "Public-clinic gap holds"],
  ["R9", "Catastrophic cost at 25%", "OR 0.952, n.s.", "—", "s", "Same as the 10% threshold"],
  ["R10", "Coverage index without state FEs", "+0.202 ***", "—", "s", "Sign preserved"],
  ["R11", "Female reference group", "57.5% unexplained", "−3.4% unexplained", "w", "Reported as a range"],
  ["R12", "State vs district clustering", "state ICC 16.3%", "district ICC 23.9%", "s", "Finer level, more variance"],
];
function Robust() {
  const [f, setF] = useState("all");
  const rows = CHECKS.filter(c => f === "all" || c[4] === f);
  return (
    <section className="cs-sec" id="robust">
      <Head n="06" eyebrow="Robustness" title="12 checks, including the four that weaken a result"
        cap="The outpatient spending gap (−4.8%) is the most stable finding; GLM Gamma puts it at −8.3%, so the true gap likely lies between the two. The inpatient spending gap is model-sensitive and is reported that way."
        right={<Seg value={f} onChange={setF} options={[["all", "All 12"], ["s", "Holds"], ["w", "Weakens"]]} />} />
      <Reveal>
        <div className="cs-card">
          <div className="gg-chk gg-chk-h"><span>#</span><span>Check</span><span>Outpatient</span><span>Inpatient</span><span>Verdict</span></div>
          <AnimatePresence initial={false}>
            {rows.map(c => (
              <motion.div key={c[0]} className="gg-chk" layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .25 }}>
                <span className="id">{c[0]}</span><b>{c[1]}</b><span className="num">{c[2]}</span><span className="num">{c[3]}</span>
                <span className={`tag ${c[4]}`}>{c[5]}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 7 · role ────────────────────────────────────────────────────── */
function Role() {
  return (
    <section className="cs-sec" id="role">
      <Head n="07" eyebrow="My part" title={<>Raw microdata to a <span style={{ whiteSpace: "nowrap" }}>15-page</span> research report</>} />
      <Reveal>
        <div className="gl-role">
          <div className="cs-ins"><b className="num">6</b><span>analysis phases in Python notebooks, from cleaning to extensions</span></div>
          <div className="cs-ins"><b className="num">4</b><span>methods: hurdle model, Oaxaca–Blinder, multilevel models, robustness battery</span></div>
          <div className="cs-ins"><b className="num">3</b><span>reference groups reported, so no single choice drives the conclusion</span></div>
          <div className="cs-ins"><b className="num">5</b><span>common explanations tested and ruled out before claiming a mechanism</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <div className="cs-stack" style={{ marginTop: 0 }}>
            {["Python", "pandas", "statsmodels", "linearmodels", "SciPy", "Probit / logit", "Log-OLS (HC3)", "Oaxaca–Blinder", "Mixed-effects models", "Bootstrap", "GLM Gamma"].map(s => <span key={s}>{s}</span>)}
          </div>
          <a className="ll-gh" style={{ background: MINT }} href="https://github.com/Rahul-Aggarwal1025/Gender_gap_in_Healthcare_Analysis" target="_blank" rel="noopener noreferrer">Code &amp; report on GitHub ↗</a>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>Association</b>One cross-section: robust associations, not causal effects.</div>
          <div className="cs-limit"><b>Self-reported</b>Spending is recalled; women’s care paid by others may be under-reported.</div>
          <div className="cs-limit"><b>Lower bound</b>If so, the gaps here understate the real ones.</div>
          <div className="cs-limit"><b>Map is raw</b>State shares are unadjusted sample descriptives.</div>
        </div>
      </Reveal>
    </section>
  );
}

export default function GenderProject({ onBack }) {
  const [k, setK] = useAutoCycle(["opd", "ipd"], 4000);
  return (
    <div className="cs gg">
      <TopBar title="Gender Gap in Healthcare Spending" onBack={onBack} links={[["raw", "Data"], ["decomp", "Decomposition"], ["where", "Where"], ["atlas", "Atlas"], ["mechanisms", "Mechanisms"], ["robust", "Robustness"], ["role", "My part"]]} />
      <div className="cs-wrap">
        <Hero k={k} setK={setK} />
        <RawPicture />
        <Decomp />
        <Receipts />
        <Atlas />
        <RuledOut />
        <Robust />
        <Role />
        <Foot title="Gender Gap in Healthcare Spending" onBack={onBack} />
      </div>
    </div>
  );
}
