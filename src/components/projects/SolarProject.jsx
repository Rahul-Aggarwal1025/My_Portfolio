import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clamp } from "./util";
import { Reveal, CountUp, Head, Seg, TopBar } from "./ui";
import DATA from "../../data/solar_data.json";
import "../../styles/sentiment.css";
import "../../styles/glucose.css";
import "../../styles/revision.css";
import "../../styles/looped.css";
import "../../styles/solar.css";

/* ─── Solar irradiance forecasting (MLPR course project, Jan–May 2026)
   Source: github.com/Rahul-Aggarwal1025/solar-irradiance-prediction (notebook outputs + readme).
   Case-study values are traced from the plots saved in main.ipynb (±~15 W/m²). ─── */

const INK = "#1D222E", CYAN = "#00cec9", CYAN_D = "#00a3a0", SUN = "#fdcb6e", NAVY = "#1e3a8a", ORANGE = "#f97316", CORAL = "#E5574F";

function useAutoCycle(keys, ms) {
  const [k, setK] = useState(keys[0]);
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setK(x => keys[(keys.indexOf(x) + 1) % keys.length]), ms); return () => clearInterval(id); }, [auto, keys, ms]);
  return [k, v => { setAuto(false); setK(v); }];
}

const SKIES = [["clear", "Clear sky"], ["cloud", "Passing clouds"], ["haze", "Haze & aerosols"]];
const SKY_NOTE = {
  clear: "Three clear days: the forecast tracks the daily arc almost exactly.",
  cloud: "Clouds break up day 2: the model smooths over sudden drops it cannot see coming.",
  haze: "Hazy middays: the model under-calls the peaks, a known weak spot.",
};
const mae = k => { const { a, p } = DATA.trace[k]; return a.reduce((s, v, i) => s + Math.abs(v - p[i]), 0) / a.length; };

function SkyChart({ k, big = false, hov, setHov }) {
  const { a, p } = DATA.trace[k];
  const W = big ? 760 : 420, H = big ? 320 : 170, L = big ? 52 : 30, R = 12, T = 12, B = big ? 34 : 20;
  const sx = i => L + i / 32 * (W - L - R), sy = v => T + (1080 - v) / 1080 * (H - T - B);
  const path = arr => arr.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  const gap = a.map((v, i) => `${i ? "L" : "M"}${sx(i)},${sy(v)}`).join("") + p.map((v, i) => [i, v]).reverse().map(([i, v]) => `L${sx(i)},${sy(v)}`).join("") + "Z";
  const onMove = e => {
    if (!setHov) return;
    const r = e.currentTarget.getBoundingClientRect();
    setHov(clamp(Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - R) * 32), 0, 32));
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Measured vs LSTM-predicted irradiance over three days, ${k}`} onMouseMove={onMove} style={setHov ? { cursor: "crosshair" } : undefined}>
      {[0, 1, 2].map(d => <rect key={d} x={sx(d * 11)} y={T} width={sx(10) - sx(0)} height={H - T - B} rx="6" fill={d % 2 ? "rgba(253,203,110,.08)" : "rgba(253,203,110,.16)"} />)}
      {(big ? [0, 250, 500, 750, 1000] : [0, 500, 1000]).map(v => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="rgba(29,34,46,.07)" /><text x={L - 6} y={sy(v) + 3.5} textAnchor="end" fontSize={big ? 11 : 9} fill="rgba(29,34,46,.5)">{v}</text></g>)}
      {big && [0, 1, 2].map(d => <text key={d} x={sx(d * 11 + 5)} y={H - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="rgba(29,34,46,.55)">DAY {d + 1} · DAYLIGHT HOURS</text>)}
      <motion.path key={k + "g"} d={gap} fill="rgba(229,87,79,.12)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6 }} />
      <motion.path key={k + "a"} d={path(a)} fill="none" stroke={NAVY} strokeWidth={big ? 3.4 : 2.6} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1 }} />
      <motion.path key={k + "p"} d={path(p)} fill="none" stroke={ORANGE} strokeWidth={big ? 3 : 2.2} strokeDasharray="6 4" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: .15 }} />
      {big && hov != null && <g>
        <line x1={sx(hov)} x2={sx(hov)} y1={T} y2={H - B} stroke={INK} strokeWidth="1.3" strokeDasharray="4 3" />
        <circle cx={sx(hov)} cy={sy(a[hov])} r="6.5" fill={NAVY} stroke={INK} strokeWidth="1.5" />
        <circle cx={sx(hov)} cy={sy(p[hov])} r="6.5" fill={ORANGE} stroke={INK} strokeWidth="1.5" />
      </g>}
      <text x={W - R} y={T + 12} textAnchor="end" fontSize={big ? 11 : 9} fill="rgba(29,34,46,.5)">W/m²</text>
    </svg>
  );
}

/* ─── 0 · hero ─────────────────────────────────────────────────────── */
function Hero({ k, setK }) {
  return (
    <>
      <section className="cs-hero">
        <div>
          <div className="cs-kicker">
            <span className="cs-pill"><i />Completed · May 2026</span>
            <span>Machine learning · data engineering · energy</span>
          </div>
          <h1 className="cs-h1">Forecasting sunlight through <span>India’s haze</span></h1>
          <p className="cs-lede">Hourly solar irradiance at <b>pollution-monitoring stations across India</b>, predicted from <b>air quality, weather and the sun’s position</b>. The best model, an LSTM, explains <b>87% of the variance</b> on a full unseen year.</p>
          <div className="cs-authors"><b>Rahul Aggarwal</b> · data pipeline · MLPR team project, Plaksha University</div>
        </div>
        <div className="cs-flip">
          <div className="cs-flip-tabs">{SKIES.map(([kk, l]) => <button key={kk} className={k === kk ? "on" : ""} onClick={() => setK(kk)}>{l}</button>)}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <AnimatePresence mode="wait">
              <motion.span key={k} className="cs-big num" style={{ color: k === "clear" ? CYAN_D : ORANGE }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>{Math.round(mae(k))}</motion.span>
            </AnimatePresence>
            <span style={{ font: "800 12px var(--mono)" }}>W/m² average error, these 3 days</span>
          </div>
          <SkyChart k={k} />
          <div className="sl-legend"><span><i style={{ background: NAVY }} />Measured</span><span><i className="dash" />LSTM forecast</span><span><i style={{ background: "rgba(229,87,79,.25)" }} />Gap</span></div>
          <div className="cs-flip-sub">{SKY_NOTE[k]}</div>
        </div>
      </section>
      <div className="cs-stats">
        <div className="cs-stat"><b><CountUp to={24.6} dec={1} suffix="M" /></b><span>raw hourly rows scraped</span></div>
        <div className="cs-stat"><b><CountUp to={572} /></b><span>monitoring stations screened</span></div>
        <div className="cs-stat"><b><CountUp to={2549291} /></b><span>station-hours modelled</span></div>
        <div className="cs-stat"><b><CountUp to={0.867} dec={3} /></b><span>R² on the 2025 test year</span></div>
      </div>
    </>
  );
}

/* ─── 1 · pipeline ─────────────────────────────────────────────────── */
const STEPS = [
  ["Scrape", "24.6M rows", "Playwright bot walks the CPCB data portal state by state and downloads raw hourly station files.", "2,863 CSV files"],
  ["Screen", "572 stations", "Drop stations with no data (3), under 40% availability (104), and thin out data-dense cities to their best 3 stations.", "−224 stations"],
  ["Locate", "591 names", "Station folder names fuzzy-matched to a master list with latitude and longitude.", "511 exact · 80 fuzzy"],
  ["Join", "ERA5", "Each station-hour joined to ERA5 reanalysis weather (cloud, temperature, dew point, pressure, rain, wind).", "hourly · by location"],
  ["Sun", "geometry", "Solar zenith, altitude and cos(zenith) computed for every station and hour.", "physics features"],
  ["Model table", "2.55M rows", "Daylight hours 2023–2025: 1,694,822 rows to train (2023–24), 849,069 to test (2025).", "out-of-time split"],
];
function Pipeline() {
  const [s, setS] = useState(0);
  return (
    <section className="cs-sec" id="pipeline">
      <Head n="01" eyebrow="Data engineering" title="From a government web portal to one clean station × hour table"
        cap="No ready-made dataset links station-level air pollution, weather and sunlight across India. Click each stage." />
      <Reveal>
        <div className="sl-rail">
          {STEPS.map(([t, n], i) => (
            <button key={t} className={`sl-step ${i === s ? "on" : ""} ${i < s ? "done" : ""}`} onClick={() => setS(i)}>
              <em>{String(i + 1).padStart(2, "0")}</em><b>{t}</b><span className="num">{n}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <AnimatePresence mode="wait">
            <motion.div key={s} className="sl-detail" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .25 }}>
              <div><div className="cs-eyebrow">Stage {s + 1} of {STEPS.length}</div><div className="cs-state-title" style={{ fontSize: 28 }}>{STEPS[s][0]}</div><div className="sl-tag">{STEPS[s][3]}</div></div>
              <p>{STEPS[s][2]}</p>
            </motion.div>
          </AnimatePresence>
          <div className="cs-funnel" style={{ marginTop: 18 }}>
            {[["Raw rows scraped", 24602472], ["Rows after station screening", 7786301], ["Station-hours in the model table", 2549291]].map(([l, n], i) => (
              <div className="cs-fun-row" key={l}>
                <motion.div className="cs-fun-bar num" style={{ background: i === 2 ? INK : CYAN, color: i === 2 ? "#FAF6EE" : INK }} initial={{ width: 0 }} whileInView={{ width: `${Math.max(14, n / 24602472 * 100)}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .1 }}>{n.toLocaleString("en-US")}</motion.div>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 2 · fuzzy station matching ──────────────────────────────────── */
function Matching() {
  const [t, setT] = useState(0.6);
  const fz = DATA.fz;
  const acc = fz.filter(r => r[0] >= t), wrong = acc.filter(r => !r[3]).length, lost = fz.filter(r => r[0] < t && r[3]).length;
  const show = [...fz].sort((x, y) => Math.abs(x[0] - t) - Math.abs(y[0] - t)).slice(0, 5).sort((x, y) => y[0] - x[0]);
  return (
    <section className="cs-sec" id="matching">
      <Head n="02" eyebrow="Station matching" title="511 station names matched exactly. The other 80 needed judgement"
        cap="Portal folder names and the coordinate list spell stations differently. A similarity score picks the closest name, first within the same city, then the state. Drag the cut-off to see the trade-off." />
      <div className="cs-grid2">
        <Reveal>
          <div className="cs-card">
            <div className="sl-strip" role="img" aria-label="80 fuzzy matches by score; teal ones are in the right city">
              {fz.map((r, i) => <i key={i} className={`${r[3] ? "ok" : "bad"} ${r[0] >= t ? "" : "off"}`} style={{ left: `${(r[0] - 0.3) / 0.7 * 100}%`, top: `${(i % 6) * 14 + 6}px` }} title={`${r[0].toFixed(2)} · ${r[1]} → ${r[2]}`} />)}
              <span className="cut" style={{ left: `${(t - 0.3) / 0.7 * 100}%` }} />
            </div>
            <div className="cs-ticks"><span>0.30</span><span>0.65</span><span>1.00</span></div>
            <input className="cs-range" type="range" min={0.3} max={0.95} step={0.01} value={t} onChange={e => setT(+e.target.value)} aria-label="Match score cut-off" />
            <div className="cs-note" style={{ marginTop: 0 }}>Closest matches to the cut-off</div>
            {show.map(([s, a, b, ok]) => (
              <div key={a} className={`sl-match ${s >= t ? "" : "off"}`}>
                <b className="num">{s.toFixed(2)}</b><span>{a.split(" - ")[0]}</span><em>→</em><span>{b.split(" - ")[0]}</span><i className={ok ? "ok" : "bad"}>{ok ? "same city" : "wrong city"}</i>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card cs-readout">
            <div className="cs-eyebrow">At a cut-off of {t.toFixed(2)}</div>
            <div className="cs-kv" style={{ fontSize: 14 }}>
              <span>Fuzzy matches accepted</span><b>{acc.length} of 80</b>
              <span>…placed in the wrong city</span><b style={{ color: wrong ? CORAL : CYAN_D }}>{wrong}</b>
              <span>Correct ones thrown away</span><b>{lost}</b>
            </div>
            <div className="cs-big num" style={{ color: wrong ? CORAL : CYAN_D, marginTop: 10 }}>{acc.length ? Math.round(wrong / acc.length * 100) : 0}%</div>
            <div style={{ font: "600 14px/1.5 var(--sans)", color: "var(--ink2)" }}>of accepted fuzzy matches point to another city. No cut-off is clean, so low scores need a manual check rather than a looser threshold.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 3 · features + sun geometry ─────────────────────────────────── */
const GROUPS = [
  ["Air quality · CPCB", "#E5574F", ["PM2.5", "PM10", "NO", "NO₂", "NOx", "NH₃", "SO₂", "CO", "Ozone"]],
  ["Weather · ERA5", "#6c5ce7", ["Cloud cover", "Temperature", "Dew point", "Pressure", "Precipitation", "Wind speed", "Wind direction", "Humidity", "Vapour-pressure deficit"]],
  ["Sun & time", "#e0a526", ["Solar zenith", "Solar altitude", "cos(zenith)", "Hour (sin, cos)", "Month (sin, cos)"]],
  ["Memory", INK, ["Irradiance 1 h ago", "Irradiance 24 h ago", "Lags of every dynamic input", "Station / city mean (target-encoded)"]],
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function sunAlt(lat, doy, hour) {
  const r = Math.PI / 180, dec = 23.44 * Math.sin(r * 360 / 365 * (284 + doy)), ha = 15 * (hour - 12);
  return Math.asin(Math.sin(lat * r) * Math.sin(dec * r) + Math.cos(lat * r) * Math.cos(dec * r) * Math.cos(ha * r)) / r;
}
const haurwitz = alt => { const c = Math.sin(alt * Math.PI / 180); return c > 0.01 ? 1098 * c * Math.exp(-0.057 / c) : 0; };
function SunWidget() {
  const [m, setM] = useState(5);
  const [h, setH] = useState(10);
  const [lat, setLat] = useState(28.6);
  const doy = m * 30.4 + 15;
  const alt = sunAlt(lat, doy, h), ghi = haurwitz(alt);
  const W = 420, H = 200, L = 20, R = 20;
  const sx = hr => L + (hr - 5) / 14 * (W - L - R), sy = v => 175 - v / 1100 * 150;
  const curve = Array.from({ length: 57 }, (_, i) => 5 + i * 0.25).map(hr => `${sx(hr).toFixed(1)},${sy(haurwitz(sunAlt(lat, doy, hr))).toFixed(1)}`).join(" ");
  return (
    <div className="cs-card">
      <div className="cs-eyebrow">Why the sun-position features matter · clear-sky physics</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg" role="img" aria-label={`Clear-sky irradiance ${Math.round(ghi)} watts per square metre`}>
        <polyline points={curve} fill="rgba(253,203,110,.25)" stroke="#e0a526" strokeWidth="2.5" />
        <line x1={L} x2={W - R} y1={175} y2={175} stroke="rgba(29,34,46,.3)" />
        <motion.circle initial={false} animate={{ cx: sx(h), cy: sy(ghi) }} transition={{ type: "spring", stiffness: 120, damping: 16 }} r="11" fill={SUN} stroke={INK} strokeWidth="2" />
        {[6, 9, 12, 15, 18].map(hr => <text key={hr} x={sx(hr)} y={192} textAnchor="middle" fontSize="10" fill="rgba(29,34,46,.5)">{hr}:00</text>)}
      </svg>
      <div className="sl-sliders">
        <label>Hour <b className="num">{String(Math.floor(h)).padStart(2, "0")}:{h % 1 ? "30" : "00"}</b><input type="range" min={6} max={18} step={0.5} value={h} onChange={e => setH(+e.target.value)} /></label>
        <label>Month <b>{MONTHS[m]}</b><input type="range" min={0} max={11} value={m} onChange={e => setM(+e.target.value)} /></label>
        <label>Latitude <b className="num">{lat.toFixed(1)}°N</b><input type="range" min={8} max={34} step={0.1} value={lat} onChange={e => setLat(+e.target.value)} /></label>
      </div>
      <div className="cs-kv"><span>Sun altitude</span><b>{Math.max(0, alt).toFixed(1)}°</b><span>Clear-sky irradiance</span><b>{Math.round(ghi)} W/m²</b></div>
      <div className="cs-note">Illustration with the Haurwitz clear-sky formula, not model output. Geometry sets the ceiling; clouds and aerosols decide how much of it reaches the panel.</div>
    </div>
  );
}
function Features() {
  const [g, setG] = useState(0);
  return (
    <section className="cs-sec" id="features">
      <Head n="03" eyebrow="Features" title="Four kinds of signal: air, weather, the sun, and the recent past"
        cap="Pollution and weather come from different sources at different resolutions; the sun’s position is computed exactly. Lags give the models short-term memory." />
      <div className="cs-grid2 even">
        <Reveal>
          <div className="cs-card">
            <div className="sl-groups">
              {GROUPS.map(([n, c], i) => <button key={n} className={g === i ? "on" : ""} style={{ "--c": c }} onClick={() => setG(i)}>{n}</button>)}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={g} className="sl-vars" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
                {GROUPS[g][2].map((v, i) => <motion.span key={v} style={{ borderColor: GROUPS[g][1] }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}>{v}</motion.span>)}
              </motion.div>
            </AnimatePresence>
            <div className="cs-kv" style={{ marginTop: 16 }}>
              <span>Target</span><b>station irradiance, W/m², clipped 0–1,200</b>
              <span>Target transform</span><b>Yeo–Johnson (skewed, many low values)</b>
              <span>Leak guard</span><b>ERA5’s own irradiance column dropped</b>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.06}><SunWidget /></Reveal>
      </div>
    </section>
  );
}

/* ─── 4 · models ──────────────────────────────────────────────────── */
const LSTM_LAYERS = [["Input", "24 h × features"], ["BiLSTM", "96 units"], ["LSTM", "96"], ["LSTM", "32"], ["Dense", "256 · dropout 0.1"], ["Dense", "128"], ["Output", "W/m²"]];
function Models() {
  const [met, setMet] = useState("r2");
  const rows = [["LightGBM", 0.8194, 44.35, "77 features incl. lags · 410 boosting rounds", "#c9c4bb"], ["LSTM", 0.8669, 39.18, "24-hour sequences per station · Huber loss", CYAN]];
  const v = r => met === "r2" ? r[1] : r[2];
  const max = met === "r2" ? 1 : 50;
  return (
    <section className="cs-sec" id="models">
      <Head n="04" eyebrow="Models" title="Trained on 2023–24, scored on all of 2025"
        cap="An out-of-time split: the test year is never seen in training, so seasonal patterns can’t leak. XGBoost was also tuned with Optuna; the sequence model won."
        right={<Seg value={met} onChange={setMet} options={[["r2", "R²"], ["mae", "MAE (W/m²)"]]} />} />
      <div className="cs-grid2">
        <Reveal>
          <div className="cs-card">
            {rows.map(r => (
              <div key={r[0]} className="sl-model">
                <div><b>{r[0]}</b><span>{r[3]}</span></div>
                <div className="bar"><motion.i initial={false} animate={{ width: `${v(r) / max * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ background: r[4] }} /></div>
                <b className="num big">{met === "r2" ? v(r).toFixed(3) : v(r).toFixed(1)}</b>
              </div>
            ))}
            <div className="cs-note">{met === "r2" ? "Higher is better: share of variation in hourly irradiance explained." : "Lower is better: average absolute error per station-hour. LightGBM RMSE was 90.6 W/m²."}</div>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="cs-card">
            <div className="cs-eyebrow" style={{ marginBottom: 10 }}>The winning LSTM</div>
            <div className="sl-layers">
              {LSTM_LAYERS.map(([n, d], i) => (
                <motion.div key={i} className={`sl-layer ${n.includes("LSTM") ? "rec" : ""}`} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }}>
                  <b>{n}</b><span>{d}</span>
                </motion.div>
              ))}
            </div>
            <div className="cs-note">Adam (lr 0.001), batch 256, early stopping and learning-rate decay; sequences never cross stations.</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 5 · case studies ────────────────────────────────────────────── */
function CaseStudies() {
  const [k, setK] = useState("cloud");
  const [hov, setHov] = useState(17);
  const { a, p } = DATA.trace[k];
  const e = p[hov] - a[hov];
  return (
    <section className="cs-sec" id="cases">
      <Head n="05" eyebrow="Forecast vs reality" title="Three days, three skies: where the forecast holds and where it slips"
        cap="Measured station irradiance (solid) against the LSTM forecast (dashed) on the 2025 test year. Hover to read any hour."
        right={<Seg value={k} onChange={setK} options={SKIES} />} />
      <Reveal>
        <div className="cs-card">
          <div className="cs-scroll" style={{ "--minw": "600px" }}><SkyChart k={k} big hov={hov} setHov={setHov} /></div>
          <div className="cs-scroll-hint">swipe chart →</div>
          <div className="rv-read">
            <span className="d">Day {Math.floor(hov / 11) + 1} · hour {hov % 11 + 1} of daylight</span>
            <span><i style={{ background: NAVY }} />Measured <b className="num">{a[hov]} W/m²</b></span>
            <span><i style={{ background: ORANGE }} />Forecast <b className="num">{p[hov]} W/m²</b></span>
            <span className="sp">Error <b className="num">{e > 0 ? "+" : ""}{e} W/m²</b></span>
          </div>
          <div className="cs-note">Values traced from the case-study plots in the project notebook (accurate to about ±15 W/m²).</div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-insights">
          {SKIES.map(([kk, l]) => <div key={kk} className="cs-ins"><b className="num" style={{ color: kk === "clear" ? CYAN_D : ORANGE }}>{Math.round(mae(kk))} W/m²</b><span>average error · {l.toLowerCase()} window</span></div>)}
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 6 · SHAP ────────────────────────────────────────────────────── */
// LightGBM mean |SHAP| (transformed target units), top features from the notebook's bar plot
const SHAP = [
  ["Irradiance 1 h ago", 0.52, "Memory"], ["Station mean", 0.14, "Location"], ["Irradiance 24 h ago", 0.13, "Memory"], ["Cloud cover", 0.06, "Weather"], ["cos(zenith)", 0.05, "Sun & time"],
  ["Solar zenith", 0.04, "Sun & time"], ["Hour (sin)", 0.04, "Sun & time"], ["Vapour-pressure deficit", 0.03, "Weather"], ["City mean", 0.03, "Location"], ["Precipitation", 0.02, "Weather"],
  ["Temperature", 0.02, "Weather"], ["Ozone", 0.02, "Air quality"], ["CO", 0.01, "Air quality"], ["NO₂", 0.01, "Air quality"],
];
const SHAP_COL = { Memory: INK, Location: "#8a8f98", Weather: "#6c5ce7", "Sun & time": "#e0a526", "Air quality": CORAL };
function Drivers() {
  const [f, setF] = useState(null);
  return (
    <section className="cs-sec" id="drivers">
      <Head n="06" eyebrow="What drives the forecast" title="Mostly the last hour and the sky. Pollution adds a little"
        cap="Mean absolute SHAP value per feature for the LightGBM model on the test set. Click a group to highlight it." />
      <Reveal>
        <div className="cs-card">
          <div className="cs-chips" style={{ marginBottom: 12 }}>
            {Object.entries(SHAP_COL).map(([g, c]) => <button key={g} className={`cs-chip ${f === g ? "on" : ""}`} onClick={() => setF(f === g ? null : g)}><span style={{ color: c }}>●</span> {g}</button>)}
          </div>
          <div className="cs-dept">
            {SHAP.map(([n, v, g]) => (
              <button key={n} style={{ gridTemplateColumns: "190px 1fr 50px", cursor: "default", opacity: f && f !== g ? .3 : 1, transition: "opacity .25s" }}>
                <span>{n}</span>
                <span className="trk"><motion.span className="fill" style={{ background: SHAP_COL[g] }} initial={{ width: 0 }} whileInView={{ width: `${v / 0.52 * 100}%` }} viewport={{ once: true }} transition={{ duration: .8 }} /></span>
                <span className="v">{v.toFixed(2)}</span>
              </button>
            ))}
          </div>
          <div className="cs-note">An honest read: last hour’s measured irradiance carries most of the signal, which makes this a one-hour-ahead forecast. Pollution features help at the margin; isolating the haze effect cleanly is the next step.</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── 7 · role ────────────────────────────────────────────────────── */
function Role() {
  return (
    <section className="cs-sec" id="role">
      <Head n="07" eyebrow="My part" title="Building the dataset the models learn from" />
      <Reveal>
        <div className="gl-role">
          <div className="cs-ins"><b className="num">3</b><span>sources joined: CPCB stations, ERA5 reanalysis, computed sun geometry</span></div>
          <div className="cs-ins"><b className="num">station × hour</b><span>one unified table, aligned in space and time</span></div>
          <div className="cs-ins"><b className="num">572 → 348</b><span>stations screened for completeness and city balance</span></div>
          <div className="cs-ins"><b className="num">2.55M</b><span>clean rows handed to the modelling notebooks</span></div>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <div className="cs-card" style={{ marginTop: 16 }}>
          <div className="cs-stack" style={{ marginTop: 0 }}>
            {["Python", "pandas", "Playwright", "ERA5", "CPCB", "TensorFlow / Keras", "LSTM", "LightGBM", "XGBoost", "Optuna", "SHAP", "scikit-learn"].map(s => <span key={s}>{s}</span>)}
          </div>
          <a className="ll-gh" style={{ background: CYAN }} href="https://github.com/Rahul-Aggarwal1025/solar-irradiance-prediction" target="_blank" rel="noopener noreferrer">Code on GitHub ↗</a>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="cs-limits" style={{ marginTop: 16 }}>
          <div className="cs-limit"><b>One hour ahead</b>Uses last hour’s measurement; not a day-ahead forecast.</div>
          <div className="cs-limit"><b>Reanalysis</b>ERA5 is observed weather after the fact, not a weather forecast.</div>
          <div className="cs-limit"><b>Station matching</b>Low-score fuzzy matches need manual checks.</div>
          <div className="cs-limit"><b>Team project</b>Modelling notebooks were shared work in a course team.</div>
        </div>
      </Reveal>
    </section>
  );
}

export default function SolarProject({ onBack }) {
  const [k, setK] = useAutoCycle(SKIES.map(s => s[0]), 4000);
  return (
    <div className="cs sl">
      <TopBar title="Solar Irradiance Forecasting" onBack={onBack} links={[["pipeline", "Pipeline"], ["matching", "Matching"], ["features", "Features"], ["models", "Models"], ["cases", "Forecasts"], ["drivers", "Drivers"], ["role", "My part"]]} />
      <div className="cs-wrap">
        <Hero k={k} setK={setK} />
        <Pipeline />
        <Matching />
        <Features />
        <Models />
        <CaseStudies />
        <Drivers />
        <Role />
        <div className="cs-foot"><button onClick={onBack}>← Return to Homepage</button></div>
      </div>
    </div>
  );
}
