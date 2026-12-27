import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sgn, useCompact } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar, Foot } from "./ui";
import DATA from "../../data/looped_data.json";
import "../../styles/sentiment.css";
import "../../styles/glucose.css";
import "../../styles/revision.css";
import "../../styles/looped.css";

/* ─── Early exit for looped LMs (Deep Learning course project, Group 28, Nov 2026)
   Results: 06_runs/results/run020_final_benchmark/scores.json (test subsets, graded with
   GSM8K exact match, math-verify and EvalPlus 0.3.1). Timing: run021_timing/summary.json. ─── */

const INK = "#1D222E", LAV = "#a29bfe", LAV_D = "#6c5ce7", CORAL = "#E5574F", GREY = "#8a8f98", TEAL = "#0E9F9A";
const BENCH = [["gsm8k", "GSM8K", 300], ["math500", "MATH-500", 100], ["humaneval@instruct", "HumanEval+", 163], ["mbpp", "MBPP+", 150]];
const R = DATA.res;

function useAutoCycle(keys, ms) {
  const [k, setK] = useState(keys[0]);
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setK(x => keys[(keys.indexOf(x) + 1) % keys.length]), ms); return () => clearInterval(id); }, [auto, keys, ms]);
  return [k, v => { setAuto(false); setK(v); }];
}

/* ─── 0 · hero ─────────────────────────────────────────────────────── */
const METHODS = [
  ["f4", "Always 4 loops", "Every token runs all four loops. Accurate, but every token pays full price.", INK],
  ["cf", "Copy-forward", "Easy tokens stop early and copy their last memory into the skipped loops. Cheap, but later tokens read stale memory.", GREY],
  ["t", "My translator", "Same early exits, but a 76M-parameter network writes the skipped memory. +10 points at the same compute.", LAV_D],
  ["ts", "Translator · strict", "A stricter rule for stopping after loop 1 buys back more accuracy for a little more compute.", LAV_D],
  ["orc", "True memory", "The cheat: later tokens get the real deep-loop memory. Not deployable; it shows what is reachable.", TEAL],
];
const MKEYS = METHODS.map(m => m[0]);

function Hero({ m, setM }) {
  const [, name, note, col] = METHODS.find(x => x[0] === m);
  const [acc, le] = R.gsm8k[m];
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />Final benchmark done</span>
            <span>Deep learning · LLM inference · PyTorch on HPC</span>
          </div>
          <h1 className="cs-h1">Stop early. <span>Remember</span> everything.</h1>
          <p className="cs-lede">Ouro-1.4B runs its layers <b>4 times per token</b>, yet most tokens are done after one. Letting them stop breaks the model’s <b>memory</b>, so I trained a network that <b>rebuilds it</b>.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> · led the early-exit and memory track · Deep Learning Group 28 (5 people), Plaksha University</div>
        </div>
        <div className="cs-flip">
          <div className="ll-methods">
            {METHODS.map(([k, l]) => <button key={k} className={m === k ? "on" : ""} onClick={() => setM(k)}>{l}</button>)}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <AnimatePresence mode="wait">
              <motion.span key={m} className="cs-big num" style={{ color: col }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>{acc.toFixed(1)}%</motion.span>
            </AnimatePresence>
            <span style={{ font: "500 16px var(--sans)" }}>GSM8K accuracy · {name}</span>
          </div>
          {[["Accuracy", acc / 100, `${acc.toFixed(1)}%`, col], ["Compute per token", le / 4, `${le.toFixed(2)} of 4 loops`, INK]].map(([l, v, t, c]) => (
            <div key={l} className="ll-meter">
              <span>{l}</span>
              <div><motion.i initial={false} animate={{ width: `${v * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ background: c }} /></div>
              <b className="num">{t}</b>
            </div>
          ))}
          <div className="cs-flip-sub">{note}</div>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={713} /></b><span>test problems, 4 benchmarks</span></div>
        <div className="cs-stat"><b><CountUp to={76} suffix="M" /></b><span>translator parameters</span></div>
        <div className="cs-stat"><b>131 : 21</b><span>problems won vs lost against copy-forward</span></div>
        <div className="cs-stat"><b><CountUp to={22} /></b><span>logged experiment runs</span></div>
      </div>
    </>
  );
}

/* ─── 1 · the memory grid (illustrative) ─────────────────────────── */
const TOKS = ["She", "eats", "3", "eggs", "a", "day", ",", "so", "in", "4", "weeks", "that", "is", "3", "×", "28"];
const EXIT0 = [1, 1, 2, 1, 1, 1, 1, 1, 1, 4, 1, 1, 1, 1, 3, 4];
const MODES = [["hole", "No fix"], ["copy", "Copy-forward"], ["tr", "Translator"], ["true", "True memory"]];
const MODE_RES = { hole: null, copy: "cf", tr: "t", true: "orc" };

function MemoryGrid() {
  const [mode, setMode] = useState("hole");
  const [ex, setEx] = useState(EXIT0);
  const n = TOKS.length, W = 760, H = 268, L = 64, T = 30, cw = (W - L - 8) / (n + 1), ch = 46;
  const cx = i => L + i * cw, cy = loop => T + (4 - loop) * ch;
  const deep = ex.filter(e => e < 4).length * 1;
  const fill = (i, loop) => {
    if (loop <= ex[i]) return { f: INK, s: INK, k: "real" };
    if (mode === "hole") return { f: "url(#ll-hatch)", s: CORAL, k: "hole" };
    if (mode === "copy") return { f: "#d9d5cc", s: GREY, k: "copy" };
    if (mode === "tr") return { f: LAV, s: INK, k: "pred" };
    return { f: TEAL, s: INK, k: "real" };
  };
  const res = MODE_RES[mode] ? R.gsm8k[MODE_RES[mode]] : null;
  const counts = TOKS.reduce((a, _, i) => { const k = fill(i, 4).k; a[k] = (a[k] || 0) + 1; return a; }, {});
  return (
    <section className="cs-sec" id="memory">
      <Head n="01" eyebrow="The problem" title="A token that stops early leaves holes in the model’s memory"
        cap="Each column is a token, each row one pass (loop) through the same 24 layers. A token that stops after loop 1 never writes its loop 2–4 memory, but later tokens that run all four loops read it. Click a column to change where that token stops."
        right={<Seg value={mode} onChange={setMode} options={MODES} />} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "720px" }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Grid of tokens by loop showing which memory slots are computed, missing, copied or predicted">
              <defs>
                <pattern id="ll-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FDE3DF" /><line x1="0" y1="0" x2="0" y2="6" stroke={CORAL} strokeWidth="2" /></pattern>
              </defs>
              {[4, 3, 2, 1].map(l => <text key={l} x={L - 14} y={cy(l) + ch / 2 + 4} textAnchor="end" fontSize="13" fontWeight="600" fill="rgba(29,34,46,.84)">Loop {l}</text>)}
              {/* attention from the token being written now, at loop 4 */}
              {TOKS.map((_, i) => {
                const k = fill(i, 4).k;
                const c = k === "hole" ? CORAL : k === "copy" ? GREY : k === "pred" ? LAV_D : TEAL;
                const x0 = cx(n) + cw / 2, x1 = cx(i) + cw / 2, y = cy(4) - 2;
                return <motion.path key={`a${i}${mode}`} d={`M${x0},${y} Q${(x0 + x1) / 2},${y - 26 - (n - i) * 1.5} ${x1},${y}`} fill="none" stroke={c} strokeWidth={k === "real" ? 1.2 : 2} opacity={k === "real" ? .35 : .9}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .7, delay: i * .03 }} />;
              })}
              {TOKS.map((t, i) => (
                <g key={i} onClick={() => setEx(e => e.map((v, j) => j === i ? (v % 4) + 1 : v))} style={{ cursor: "pointer" }}>
                  {[1, 2, 3, 4].map(l => {
                    const f = fill(i, l);
                    return <rect key={l} className="ll-cell" x={cx(i) + 3} y={cy(l) + 3} width={cw - 6} height={ch - 6} rx="5" fill={f.f} stroke={f.s} strokeWidth="1.5" strokeDasharray={f.k === "hole" ? "3 2" : undefined} />;
                  })}
                  <text x={cx(i) + cw / 2} y={cy(1) + ch + 19} textAnchor="middle" fontSize="14" fontWeight="600" fill={INK}>{t}</text>
                  <text x={cx(i) + cw / 2} y={cy(1) + ch + 36} textAnchor="middle" fontSize="12" fill="rgba(29,34,46,.76)">exit {ex[i]}</text>
                </g>
              ))}
              {[1, 2, 3, 4].map(l => <rect key={l} x={cx(n) + 3} y={cy(l) + 3} width={cw - 6} height={ch - 6} rx="5" fill={l === 4 ? "#fdcb6e" : INK} stroke={INK} strokeWidth="2" />)}
              <text x={cx(n) + cw / 2} y={cy(1) + ch + 19} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>84</text>
              <text x={cx(n) + cw / 2} y={cy(1) + ch + 36} textAnchor="middle" fontSize="12" fill="rgba(29,34,46,.76)">now</text>
            </svg>
          </div>
          <div className="cs-scroll-hint">swipe chart →</div>
          <div className="rv-read">
            <span className="d">Loop 4 reads {n} tokens</span>
            <span><i style={{ background: INK }} />real {counts.real || 0}</span>
            {mode === "hole" && <span><i style={{ background: CORAL }} />missing {counts.hole || 0}</span>}
            {mode === "copy" && <span><i style={{ background: "#d9d5cc" }} />stale copies {counts.copy || 0}</span>}
            {mode === "tr" && <span><i style={{ background: LAV }} />predicted {counts.pred || 0}</span>}
            <span className="sp">{res ? <>GSM8K <b className="num">{res[0].toFixed(1)}%</b> at {res[1].toFixed(2)} loops</> : <>model can’t run: {deep} tokens have no deep memory</>}</span>
          </div>
          <div className="cs-note">Illustrative sentence and exit pattern; the accuracies are the real GSM8K test results for each fix.</div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card soft" style={{ marginTop: 16 }}>
          <div className="cs-eyebrow" style={{ marginBottom: 10 }}>Where tokens really stop · my translator, confidence 0.9 · share of generated tokens</div>
          {BENCH.map(([b, l]) => {
            const s = R[b].t[2];
            return (
              <div key={b} className="ll-share">
                <span>{l}</span>
                <div>{s.map((v, j) => <motion.i key={j} initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: j * .08 }} style={{ background: [LAV, "#c7c1ff", "#e4e0ff", INK][j], color: j === 3 ? "#FAF6EE" : INK }}>{v >= 8 ? `${Math.round(v)}%` : ""}</motion.i>)}</div>
              </div>
            );
          })}
          <div className="gl-key"><span><i style={{ background: LAV }} />Stop after loop 1</span><span><i style={{ background: "#c7c1ff" }} />Loop 2</span><span><i style={{ background: "#e4e0ff" }} />Loop 3</span><span><i style={{ background: INK }} />All 4 loops</span></div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 2 · diagnosis ───────────────────────────────────────────────── */
function Diagnosis() {
  const [b, setB] = useState("gsm8k");
  const r = R[b], gain = r.orc[0] - r.cf[0];
  const rows = [["Copy-forward", r.cf, GREY], ["True memory", r.orc, TEAL], ["Always 4 loops", r.f4, INK]];
  return (
    <section className="cs-sec" id="diagnosis">
      <Head n="02" eyebrow="Diagnosis" title="Two suspects: the stopping rule or the memory. I tested both"
        cap="Same model, same stopping rule, almost the same compute. The only change is whether later tokens see the real deep-loop memory."
        right={<Seg value={b} onChange={setB} options={BENCH.map(([k, l]) => [k, l])} />} />
      <div className="cs-mech">
        <Reveal>
          <div className="cs-card" style={{ height: "100%" }}>
            <div className="cs-eyebrow">Suspect 1 · the memory</div>
            {rows.map(([l, [acc, le], c]) => (
              <div key={l} className="ll-meter" style={{ gridTemplateColumns: "116px 1fr 112px" }}>
                <span>{l}</span>
                <div><motion.i initial={false} animate={{ width: `${acc}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ background: c }} /></div>
                <b className="num">{acc.toFixed(1)}% · {le.toFixed(2)}×</b>
              </div>
            ))}
            <AnimatePresence mode="wait">
              <motion.div key={b} className="cs-big num" style={{ color: TEAL, marginTop: 10 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>+{gain.toFixed(1)} pts</motion.div>
            </AnimatePresence>
            <div className="cs-note" style={{ marginTop: 4 }}>from fixing the memory alone, at {r.orc[1].toFixed(2)} vs {r.cf[1].toFixed(2)} loops per token</div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card" style={{ height: "100%" }}>
            <div className="cs-eyebrow">Suspect 2 · the stopping rule</div>
            <div className="cs-test-h" style={{ marginTop: 10 }}><span>Check</span><span>Finding</span><span>Guilty?</span></div>
            {[["A stopped token disagrees with its own 4-loop answer", "0.1–0.3%", "z"], ["First wrong token in an answer ran all 4 loops", "≥ 95%", "z"], ["Errors appear at loop-1 memory", "never", "z"]].map(([t, f, c]) => (
              <div key={t} className="cs-test"><span>{t}</span><span className="exp">{f}</span><span className={`obs ${c}`}>no</span></div>
            ))}
            <div className="cs-verdict" style={{ background: "#EEEBFF", borderColor: LAV_D, color: LAV_D }}>Verdict: fix what gets written, not when to stop</div>
            <div className="cs-note">So a smarter exit head had almost nothing to gain. The mistakes come from hard tokens reading easy tokens’ faked memory.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 3 · the translator ──────────────────────────────────────────── */
const VERS = [
  ["v4", 378, 0.0776, "Full-rank-256 translator, trained end to end with KL against the 4-loop model. The held-out benchmark for every later version."],
  ["v5", 378, 0.0739, "+600 GSM8K, +800 MATH, +2,000 decontaminated code and +600 on-policy texts. Training KL fell 35%, held-out only 5%: it memorises."],
  ["v6", 409, 0.0741, "Added an attention branch over the last 64 tokens (EAGLE-style). Never beat v5 on held-out data; the best checkpoint was its starting point."],
  ["tiny", 76, 0.0783, "v5 pruned to rank 64 without the hidden-state input, then fine-tuned. 5× smaller, same test accuracy (30 vs 29 wins, p = 1.0). The final model."],
  ["v7", 17.7, 0.0741, "NativeMem: writes through Ouro’s own frozen key/value projections. Matches v5 with 21× fewer parameters but missed its pre-set pass rule (< 0.0739)."],
];

function Architecture() {
  const W = 760, H = 250;
  const box = (x, y, w, h, t, s, fill = "#FFFFFF") => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill={fill} stroke={INK} strokeWidth="2" />
      <text x={x + w / 2} y={y + h / 2 - (s ? 3 : -4)} textAnchor="middle" fontSize="14" fontWeight="700" fill={fill === INK ? "#FAF6EE" : INK}>{t}</text>
      {s && <text x={x + w / 2} y={y + h / 2 + 17} textAnchor="middle" fontSize="12.5" fill={fill === INK ? "rgba(250,246,238,.88)" : "rgba(29,34,46,.84)"}>{s}</text>}
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Architecture: a token's memory at its exit loop goes through a low-rank translator that predicts the skipped loops' memory; it is trained with a KL loss against the full 4-loop model">
      <defs><marker id="ll-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill={INK} /></marker></defs>
      {box(10, 30, 150, 58, "Token stops", "at loop k")}
      {box(195, 30, 160, 58, "Its K, V at loop k", "24 layers")}
      {box(390, 22, 170, 74, "Translator", "low-rank MLP · rank 64", LAV)}
      {box(595, 30, 155, 58, "K, V for loops k+1…4", "written to the cache")}
      {box(195, 168, 200, 58, "Ouro-1.4B, all 4 loops", "frozen teacher", INK)}
      {box(470, 168, 200, 58, "Ouro + predicted memory", "student")}
      {[[160, 59, 195, 59], [355, 59, 390, 59], [560, 59, 595, 59], [672, 88, 600, 168]].map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={INK} strokeWidth="2" markerEnd="url(#ll-arr)" className="ll-flow" />
      ))}
      <line x1={395} y1={197} x2={470} y2={197} stroke={CORAL} strokeWidth="2.5" strokeDasharray="5 4" className="ll-flow" />
      <rect x={398} y={182} width={68} height={30} rx="6" fill="#FDE3DF" stroke={CORAL} strokeWidth="1.5" />
      <text x={432} y={201} textAnchor="middle" fontSize="13" fontWeight="700" fill="#b8372f">KL loss</text>
      <path d="M570,168 C570,130 480,130 475,98" fill="none" stroke={CORAL} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#ll-arr)" className="ll-flow" />
      <text x={462} y={134} textAnchor="end" fontSize="13" fontWeight="600" fill="#b8372f">gradients train only the translator</text>
    </svg>
  );
}

function Translator() {
  const [v, setV] = useState("tiny");
  const sel = VERS.find(x => x[0] === v);
  const W = useCompact() ? 370 : 520, H = 280, L = 50, Rr = 18, T = 20, B = 50;
  const sx = p => L + (Math.log10(p) - 1) / (Math.log10(700) - 1) * (W - L - Rr);
  const sy = k => T + (0.0800 - k) / 0.0075 * (H - T - B);
  return (
    <section className="cs-sec" id="translator">
      <Head n="03" eyebrow="Method" title="Keep the model frozen. Train a small network to write the missing memory"
        cap="The translator sees a token’s keys and values at the loop where it stopped and predicts them for the loops it skipped. It learns end to end: the loss is how far the patched model’s next-token distribution is from the full model’s." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "680px" }}><Architecture /></div>
          <div className="cs-scroll-hint">swipe diagram →</div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-grid2" style={{ marginTop: 20 }}>
          <div className="cs-card">
            <div className="cs-eyebrow">Five versions vs a wall · held-out validation KL (lower is better)</div>
            <div className="cs-scroll" style={{ "--minw": "100%", marginTop: 12 }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label="Held-out KL stays near 0.074 whether the translator has 18 million or 409 million parameters">
                {[0.074, 0.076, 0.078, 0.080].map(k => <g key={k}><line x1={L} x2={W - Rr} y1={sy(k)} y2={sy(k)} stroke="rgba(29,34,46,.07)" /><text x={L - 8} y={sy(k) + 4.5} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">{k.toFixed(3)}</text></g>)}
                <rect x={L} y={sy(0.0745)} width={W - L - Rr} height={sy(0.0735) - sy(0.0745)} fill="rgba(229,87,79,.12)" />
                <text x={W - Rr} y={sy(0.0735) + 18} textAnchor="end" fontSize="13" fontWeight="600" fill="#b8372f">The 0.074 wall</text>
                {[10, 30, 100, 300].map(p => <text key={p} x={sx(p)} y={H - 28} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{p}M</text>)}
                {VERS.map(([k, p, kl]) => (
                  <g key={k} onClick={() => setV(k)} onMouseEnter={() => setV(k)} style={{ cursor: "pointer" }}>
                    <circle cx={sx(p)} cy={sy(kl)} r={v === k ? 13 : 9} fill={k === "tiny" ? LAV : v === k ? "#fdcb6e" : "#FFFFFF"} stroke={INK} strokeWidth="2" />
                    <text x={sx(p) + (k === "v6" ? 16 : k === "v5" ? -16 : 0)} y={sy(kl) - (k === "v5" || k === "v6" ? -4 : v === k ? 19 : 14)} textAnchor={k === "v6" ? "start" : k === "v5" ? "end" : "middle"} fontSize="14" fontWeight="700" fill={INK}>{k}</text>
                  </g>
                ))}
                <text x={W - Rr} y={H - 6} textAnchor="end" fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)">Parameters, log scale →</text>
              </svg>
            </div>
          </div>
          <div className="cs-card cs-readout">
            <div className="cs-chips" style={{ marginBottom: 10 }}>{VERS.map(([k]) => <button key={k} className={`cs-chip ${v === k ? "on" : ""}`} onClick={() => setV(k)}>{k}</button>)}</div>
            <AnimatePresence mode="wait">
              <motion.div key={v} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}>
                <div className="cs-state-title">{sel[0] === "tiny" ? "tiny · the final model" : sel[0]}</div>
                <div className="cs-kv"><span>Parameters</span><b>{sel[1]}M</b><span>Held-out KL</span><b>{sel[2].toFixed(4)}</b></div>
                <p style={{ font: "400 16px/1.6 var(--sans)", color: "var(--ink2)", margin: "14px 0 0" }}>{sel[3]}</p>
              </motion.div>
            </AnimatePresence>
            <div className="cs-note">Size from 18M to 409M barely moves the error: what limits it is the information in one token, not capacity. v7 is measured on the core split.</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 4 · results frontier ────────────────────────────────────────── */
const PTS = {
  c9: [["cf", "Copy-forward", GREY], ["orc", "True memory", TEAL], ["v5", "Big translator v5", "#c7c1ff"], ["t", "My translator", LAV_D]],
  st: [["cfs", "Copy-forward", GREY], ["v5s", "Big translator v5", "#c7c1ff"], ["ts", "My translator", LAV_D]],
};
function Frontier() {
  const [b, setB] = useState("humaneval@instruct");
  const [rule, setRule] = useState("c9");
  const [hov, setHov] = useState(null);
  const r = R[b];
  const pts = PTS[rule];
  const key = hov && pts.find(p => p[0] === hov) ? hov : pts[pts.length - 1][0];
  const all = [...["f1", "f2", "f3", "f4"], ...pts.map(p => p[0])].map(k => r[k][0]);
  const lo = Math.floor((Math.min(...all) - 5) / 10) * 10, hi = Math.ceil((Math.max(...all) + 4) / 10) * 10;
  const c = useCompact();
  const W = c ? 380 : 560, H = 340, L = 46, Rr = 16, T = 18, B = 50;
  const sx = x => L + (x - 0.85) / 3.35 * (W - L - Rr), sy = y => T + (hi - y) / (hi - lo) * (H - T - B);
  const line = ["f1", "f2", "f3", "f4"].map(k => `${sx(r[k][1])},${sy(r[k][0])}`).join(" ");
  const p = r[key], gap = p[3], meta = pts.find(x => x[0] === key);
  return (
    <section className="cs-sec" id="results">
      <Head n="04" eyebrow="Results" title="Above the fixed-depth line on three of four benchmarks, at equal compute"
        cap="The black line joins fixed 1, 2, 3 and 4 loops. Points above it beat simply running fewer loops for everyone. Compute counts the translator’s own cost and the confidence checks."
        right={<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Seg value={b} onChange={k => { setB(k); setHov(null); }} options={BENCH.map(([k, l]) => [k, l])} />
          <Seg value={rule} onChange={k => { setRule(k); setHov(null); }} options={[["c9", "Rule: conf 0.9"], ["st", "Rule: strict"]]} />
        </div>} />
      <Reveal>
        <div className="cs-grid2">
          <div className="cs-card">
            <div className="cs-scroll" style={{ "--minw": "100%" }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Accuracy against compute on ${b}`}>
                {Array.from({ length: (hi - lo) / 10 + 1 }, (_, i) => lo + i * 10).map(y => <g key={y}><line x1={L} x2={W - Rr} y1={sy(y)} y2={sy(y)} stroke="rgba(29,34,46,.07)" /><text x={L - 8} y={sy(y) + 4} textAnchor="end" fontSize="13" fill="rgba(29,34,46,.76)">{y}%</text></g>)}
                {[1, 2, 3, 4].map(x => <text key={x} x={sx(x)} y={H - 28} textAnchor="middle" fontSize="13" fill="rgba(29,34,46,.76)">{x}</text>)}
                <text x={W - Rr} y={H - 6} textAnchor="end" fontSize="13" fontWeight="500" fill="rgba(29,34,46,.84)">Loop-equivalents per token →</text>
                <motion.polyline key={b + "l"} points={line} fill="none" stroke={INK} strokeWidth="2.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .8 }} />
                {["f1", "f2", "f3", "f4"].map((k, i) => <g key={k}><rect x={sx(r[k][1]) - 6} y={sy(r[k][0]) - 6} width="12" height="12" fill={INK} /><text x={sx(r[k][1]) + [10, 10, 0, 6][i]} y={sy(r[k][0]) + (i === 2 ? -14 : 22)} textAnchor={["start", "start", "middle", "end"][i]} fontSize="13" fontWeight="600" fill={INK} paintOrder="stroke" stroke="#fff" strokeWidth="4">{i + 1} loop{i ? "s" : ""}</text></g>)}
                {gap != null && <line x1={sx(p[1])} x2={sx(p[1])} y1={sy(p[0])} y2={sy(p[0] - gap)} stroke={gap >= 0 ? LAV_D : CORAL} strokeWidth="2" strokeDasharray="4 3" />}
                {pts.map(([k, , c]) => (
                  <g key={k} onMouseEnter={() => setHov(k)} onClick={() => setHov(k)} style={{ cursor: "pointer" }}>
                    <motion.circle initial={false} animate={{ cx: sx(r[k][1]), cy: sy(r[k][0]) }} transition={{ type: "spring", stiffness: 90, damping: 16 }} r={k === key ? 11 : 8} fill={c} stroke={INK} strokeWidth="2" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="cs-chips" style={{ marginTop: 14 }}>
              {pts.map(([k, l, c]) => <button key={k} className={`cs-chip ${k === key ? "on" : ""}`} onClick={() => setHov(k)}><span style={{ color: c }}>●</span> {l}</button>)}
            </div>
          </div>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">{meta[1]} · {BENCH.find(x => x[0] === b)[1]}</div>
            <div className="cs-big num" style={{ color: gap >= 0 ? LAV_D : CORAL }}>{gap == null ? "—" : `${sgn(gap, 1)} pts`}</div>
            <div style={{ font: "500 16px var(--sans)", marginTop: 2 }}>vs the fixed-depth line at the same compute</div>
            <div className="cs-kv">
              <span>Accuracy</span><b>{p[0].toFixed(1)}%</b>
              <span>Compute</span><b>{p[1].toFixed(2)} loop-equivalents</b>
              <span>Line at that compute</span><b>{gap == null ? "—" : (p[0] - gap).toFixed(1) + "%"}</b>
            </div>
            <div className="ll-share" style={{ marginTop: 14 }}>
              <span>Exits</span>
              <div>{p[2].map((v, j) => <i key={j} style={{ width: `${v}%`, background: [LAV, "#c7c1ff", "#e4e0ff", INK][j], color: j === 3 ? "#FAF6EE" : INK }}>{v >= 10 ? `L${j + 1}` : ""}</i>)}</div>
            </div>
            <div className="cs-note">Pick a point. Mean gap for my translator: +6.3 points (conf 0.9) and +3.5 (strict) across the four benchmarks; below the line only on MBPP+ at conf 0.9.</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 5 · every problem ───────────────────────────────────────────── */
const CODE = { "0": ["Both wrong", "transparent"], "1": ["Only my translator", LAV_D], "2": ["Only copy-forward", CORAL], "3": ["Both right", "#d9d5cc"] };
function Problems() {
  const [f, setF] = useState(null);
  const [e, setE] = useState(0);
  const ex = DATA.examples[e];
  const totals = { "0": 0, "1": 0, "2": 0, "3": 0 };
  Object.values(DATA.grid).forEach(g => [...g].forEach(c => { totals[c]++; }));
  return (
    <section className="cs-sec" id="problems">
      <Head n="05" eyebrow="713 problems" title="One dot per test problem. Purple ones only the translator solved"
        cap="Same frozen model, same stopping rule (confidence 0.9). Copy-forward vs my translator on every test problem. Paired sign test: 131 vs 21, p < 0.001." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-chips" style={{ marginBottom: 12 }}>
            {["1", "2", "3", "0"].map(c => <button key={c} className={`cs-chip ${f === c ? "on" : ""}`} onClick={() => setF(f === c ? null : c)}><span style={{ color: c === "0" ? INK : CODE[c][1] }}>●</span> {CODE[c][0]} · {totals[c]}</button>)}
          </div>
          {BENCH.map(([b, l, n]) => (
            <div key={b} className="ll-dots-row">
              <span>{l}<em>{n}</em></span>
              <div className="ll-dots">
                {[...DATA.grid[b]].map((c, i) => <i key={i} className={`c${c} ${f && f !== c ? "dim" : ""}`} />)}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div className="cs-eyebrow">Real outputs · GSM8K · same model, same question</div>
            <Seg value={String(e)} onChange={k => setE(+k)} options={DATA.examples.map((x, i) => [String(i), `Problem ${i + 1}`])} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={e} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
              <div className="ll-q">“{ex.q}” <span>answer {ex.gold}</span></div>
              <div className="cs-grid2 even">
                <div className="ll-out bad"><div className="h"><b>Copy-forward</b><span>✗ says {ex.cf.match(/answer is \$?([\d.,]+)/)?.[1] ?? "?"}</span></div><p>{ex.cf}</p></div>
                <div className="ll-out good"><div className="h"><b>My translator</b><span>✓ says {ex.gold}</span></div><p>{ex.ours}</p></div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="cs-note">Unedited model outputs from the graded test files. Both runs stop early on a similar share of tokens; only the memory fix differs.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 6 · honest negatives ────────────────────────────────────────── */
const IDEAS = [
  ["Context branch (v6)", "Attend over the last 64 tokens", "Held-out KL never beat v5", "x"],
  ["Native memory writer (v7)", "Write through Ouro’s own projections", "0.0741 vs a 0.0739 pass rule", "x"],
  ["Extra KV loss", "Also match the true keys and values", "KL 0.0770 vs 0.0783; accuracy flat", "z"],
  ["Feed loop-2 memory in", "Give the translator more input", "Learned nothing: best checkpoint = step 0", "x"],
  ["Learned risk gate", "Veto exits the translator will get wrong", "Predicts error (r = 0.91) but ties a random veto", "x"],
];
const SPEED = [["Copy-forward", 66.6, GREY], ["Always 1 loop", 79.8, "#c9c4bb"], ["Always 4 loops", 137.5, INK], ["Always 2 loops", 155.6, "#c9c4bb"], ["My translator", 167.8, LAV_D], ["Always 3 loops", 212.2, "#c9c4bb"], ["Translator · strict", 274.5, LAV], ["Big translator v5", 275.9, "#c7c1ff"]];
function Negatives() {
  const [tab, setTab] = useState("ideas");
  return (
    <section className="cs-sec" id="negatives">
      <Head n="06" eyebrow="What didn’t work" title="Ideas tested against a pass rule set before the run"
        cap="Each idea had a pre-set threshold. None cleared it, and the write-up says so."
        right={<Seg value={tab} onChange={setTab} options={[["ideas", "Ideas tried"], ["speed", "Wall-clock speed"]]} />} />
      <Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
            {tab === "ideas" ? (
              <div className="cs-card">
                <div className="ll-idea ll-idea-h"><span>Idea</span><span>Why it might help</span><span>Result</span></div>
                {IDEAS.map(([a, b, c, k]) => <div key={a} className="ll-idea"><b>{a}</b><span>{b}</span><span className={`obs ${k}`}>{c}</span></div>)}
                <div className="cs-note">Three independent routes stopped at the same held-out KL of about 0.074: per-token information is used up, which points to context-aware memory as the next step.</div>
              </div>
            ) : (
              <div className="cs-card">
                <div className="cs-eyebrow" style={{ marginBottom: 10 }}>Milliseconds per generated token · laptop RTX 4060, batch 1, 40 prompts (lower is faster)</div>
                <div className="cs-dept">
                  {SPEED.map(([l, v, c]) => (
                    <button key={l} style={{ gridTemplateColumns: "170px 1fr 60px", cursor: "default" }}>
                      <span>{l}</span>
                      <span className="trk"><motion.span className="fill" style={{ background: c }} initial={{ width: 0 }} animate={{ width: `${v / 290 * 100}%` }} transition={{ duration: .7 }} /></span>
                      <span className="v">{v.toFixed(0)}</span>
                    </button>
                  ))}
                </div>
                <div className="cs-note">The honest catch: in this Python prototype the translator calls take about 45% of the time, so it is not yet faster than running all 4 loops. Compute is reported in loop-equivalents, the hardware-neutral measure.</div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </section>
  );
}

/* ─── 7 · role ────────────────────────────────────────────────────── */
function Role() {
  return (
    <section className="cs-sec" id="role">
      <Head n="07" eyebrow="My part" title="From diagnosis to final benchmark, on a shared GPU cluster" />
      <Reveal>
        <div className="gl-role">
          <div className="cs-ins"><b className="num">22</b><span>logged runs, each with its own script, job file and results folder</span></div>
          <div className="cs-ins"><b className="num">1,800</b><span>GPU-minutes a week per account; jobs chained across 3 team accounts</span></div>
          <div className="cs-ins"><b className="num">35,456</b><span>10-word hashes in the decontamination blocklist for training prompts</span></div>
          <div className="cs-ins"><b className="num">text = text</b><span>4-loop rerun matched earlier outputs exactly, so old baselines stayed valid</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <div className="cs-stack" style={{ marginTop: 0 }}>
            {["Python", "PyTorch", "Ouro-1.4B", "KV cache", "KL distillation", "Low-rank pruning", "SLURM", "MIG GPUs", "EvalPlus", "math-verify", "Paired sign tests"].map(s => <span key={s}>{s}</span>)}
          </div>
          <a className="ll-gh" href="https://github.com/Rahul-Aggarwal1025/DL_Group_28" target="_blank" rel="noopener noreferrer">Code on GitHub ↗</a>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>Test subsets</b>713 problems from four benchmarks, not the full sets.</div>
          <div className="cs-limit"><b>Not faster yet</b>Wall-clock gains need a fused engine; this is a prototype.</div>
          <div className="cs-limit"><b>Ties 2 loops</b>Matches fixed 2 loops overall; does not reach 3–4.</div>
          <div className="cs-limit"><b>One model</b>All results are on Ouro-1.4B.</div>
        </div>
      </Reveal>
    </section>
  );
}

export default function LoopedLMProject({ onBack }) {
  const [m, setM] = useAutoCycle(MKEYS, 3600);
  return (
    <div className="cs ll">
      <TopBar title="Early Exit for Looped Language Models" onBack={onBack} links={[["memory", "Problem"], ["diagnosis", "Diagnosis"], ["translator", "Method"], ["results", "Results"], ["problems", "Problems"], ["negatives", "Negatives"], ["role", "My part"]]} />
      <div className="cs-wrap">
        <Hero m={m} setM={setM} />
        <MemoryGrid />
        <Diagnosis />
        <Translator />
        <Frontier />
        <Problems />
        <Negatives />
        <Role />
        <Foot title="Early Exit for Looped Language Models" onBack={onBack} />
      </div>
    </div>
  );
}
