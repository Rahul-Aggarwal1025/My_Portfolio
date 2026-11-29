const ink = "#1D222E";

/* Event-study profile (Corporate Finance project): mean cumulative abnormal return in bps,
   days −5…+20 around 5,012 dated consensus revisions (04_workspace/output/tables/h3_profile.csv) */
const H3_UP = [1.7, 6.0, 13.0, 24.4, 44.0, 57.7, 63.1, 63.4, 67.9, 71.6, 76.3, 77.1, 69.9, 73.0, 68.3, 73.2, 68.2, 62.2, 64.3, 71.6, 71.3, 72.3, 69.8, 72.0, 76.3, 76.8];
const H3_DOWN = [-4.7, -8.5, -9.8, -11.4, -13.3, -18.3, -19.9, -24.0, -28.5, -28.3, -29.3, -26.5, -33.3, -31.8, -37.9, -39.2, -40.8, -45.3, -45.3, -43.7, -46.2, -45.3, -35.9, -37.7, -32.3, -30.4];

export function ProjectCardFigure({ projectId, accentColor }) {
  if (projectId === 1) {
    return (
      <svg role="img" aria-label="A downward fitted line shows that larger falls in work-life balance ratings are associated with higher next-quarter excess returns. A one-standard-deviation fall is associated with a 0.83 percentage point increase." viewBox="0 0 230 78" width="100%" height="78" style={{ display: "block" }}>
        <text x="5" y="10" fill="#65707C" fontSize="6.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">WITHIN-FIRM ASSOCIATION · NEXT QUARTER</text>
        <line x1="10" y1="60" x2="105" y2="60" stroke="rgba(29,34,46,.24)" strokeWidth="1" />
        <line x1="10" y1="18" x2="10" y2="60" stroke="rgba(29,34,46,.24)" strokeWidth="1" />
        <path d="M 16 23 C 38 29, 67 43, 100 54" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="16" cy="23" r="2.4" fill={accentColor} stroke={ink} strokeWidth="1" />
        <circle cx="100" cy="54" r="2.4" fill={accentColor} stroke={ink} strokeWidth="1" />
        <text x="13" y="72" fill="#65707C" fontSize="6" fontFamily="'JetBrains Mono', monospace">WLB RATING FALLS</text>
        <rect x="119" y="17" width="105" height="49" rx="7" fill="#FFF4CE" stroke="rgba(29,34,46,.14)" />
        <text x="128" y="34" fill={ink} fontSize="15" fontFamily="'Outfit', sans-serif" fontWeight="900">+0.83 pp</text>
        <text x="128" y="46" fill="#49515C" fontSize="7" fontFamily="'JetBrains Mono', monospace">PER 1 SD DROP</text>
        <text x="128" y="57" fill="#49515C" fontSize="7" fontFamily="'JetBrains Mono', monospace">EXCESS RETURN</text>
      </svg>
    );
  }

  if (projectId === 2) {
    const chartStart = 92;
    const chartWidth = 112;
    const scale = chartWidth / 24;
    return (
      <svg role="img" aria-label="On different evaluation settings, CGM-assisted forecasting reached 3.94 and 8.68 milligrams per deciliter RMSE. Heart-rate-only cross-device transfer reached 20.94, close to the 20.3 mean-predictor baseline." viewBox="0 0 230 82" width="100%" height="82" style={{ display: "block" }}>
        <text x="5" y="10" fill="#65707C" fontSize="6.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">RMSE IN mg/dL · LOWER IS BETTER</text>
        <text x="5" y="28" fill={ink} fontSize="7" fontFamily="'JetBrains Mono', monospace" fontWeight="700">NEW PARTICIPANTS</text>
        <text x="5" y="37" fill="#65707C" fontSize="6" fontFamily="'JetBrains Mono', monospace">CGM-ASSISTED · n=5</text>
        <rect x={chartStart} y="21" width={Math.max(4, 3.94 * scale)} height="14" rx="4" fill="#72A18A" />
        <text x={chartStart + 3.94 * scale + 5} y="31" fill={ink} fontSize="7" fontFamily="'JetBrains Mono', monospace" fontWeight="800">3.94</text>

        <text x="5" y="57" fill={ink} fontSize="7" fontFamily="'JetBrains Mono', monospace" fontWeight="700">HR-ONLY TRANSFER</text>
        <text x="5" y="66" fill="#65707C" fontSize="6" fontFamily="'JetBrains Mono', monospace">CROSS-DEVICE · n=16</text>
        <rect x={chartStart} y="50" width={20.94 * scale} height="14" rx="4" fill={accentColor} />
        <line x1={chartStart + 20.3 * scale} y1="46" x2={chartStart + 20.3 * scale} y2="69" stroke={ink} strokeWidth="1.5" strokeDasharray="2 2" />
        <text x="206" y="57" fill={ink} fontSize="7" fontFamily="'JetBrains Mono', monospace" fontWeight="800">20.94</text>
        <text x="149" y="78" fill="#65707C" fontSize="5.8" fontFamily="'JetBrains Mono', monospace">DASH = MEAN BASELINE 20.3</text>
      </svg>
    );
  }

  if (projectId === 4) {
    // Paired test problems where exactly one method was right (4 benchmarks pooled)
    const x0 = 8, w = 214, wins = 131, losses = 21;
    const ww = (wins / (wins + losses)) * w;
    return (
      <svg role="img" aria-label="On paired test problems where only one method was right, the learned translator won 131 and copy-forward won 21, sign test p below 0.001. The translator has 76 million parameters." viewBox="0 0 230 80" width="100%" height="80" style={{ display: "block" }}>
        <text x="5" y="10" fill="#65707C" fontSize="6.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">ONLY ONE METHOD RIGHT · 4 BENCHMARKS</text>
        <rect x={x0} y="17" width={ww} height="15" rx="4" fill={accentColor} stroke={ink} strokeWidth="1.2" />
        <rect x={x0 + ww + 2} y="17" width={w - ww - 2} height="15" rx="4" fill="#E8E3D8" stroke={ink} strokeWidth="1.2" />
        <text x={x0 + 6} y="28" fill={ink} fontSize="8" fontFamily="'Outfit', sans-serif" fontWeight="900">131 · OUR TRANSLATOR</text>
        <text x={x0 + w - 4} y="28" textAnchor="end" fill={ink} fontSize="7.5" fontFamily="'Outfit', sans-serif" fontWeight="900">21</text>
        <text x={x0 + w - 2} y="41" textAnchor="end" fill="#65707C" fontSize="5.6" fontFamily="'JetBrains Mono', monospace">COPY-FORWARD</text>
        <rect x="8" y="48" width="104" height="28" rx="6" fill="#EFEDFF" stroke="rgba(29,34,46,.14)" />
        <text x="15" y="62" fill={ink} fontSize="11" fontFamily="'Outfit', sans-serif" fontWeight="900">76M params</text>
        <text x="15" y="71" fill="#49515C" fontSize="5.8" fontFamily="'JetBrains Mono', monospace">5× SMALLER, SAME ACCURACY</text>
        <rect x="118" y="48" width="104" height="28" rx="6" fill="#FFF4CE" stroke="rgba(29,34,46,.14)" />
        <text x="125" y="62" fill={ink} fontSize="11" fontFamily="'Outfit', sans-serif" fontWeight="900">p &lt; 0.001</text>
        <text x="125" y="71" fill="#49515C" fontSize="5.8" fontFamily="'JetBrains Mono', monospace">PAIRED SIGN TEST</text>
      </svg>
    );
  }

  if (projectId === 5) {
    // Oaxaca–Blinder: explained vs unexplained share of the gender spending gap
    const rows = [
      { label: "OPD · RURAL", u: 48.1 },
      { label: "OPD · ALL", u: 37.8 },
      { label: "IPD · ALL", u: 19.9 },
    ];
    const x0 = 62, w = 132;
    return (
      <svg role="img" aria-label="Oaxaca–Blinder decomposition: the unexplained share of the gender spending gap is 48.1 percent for rural outpatient care, 37.8 percent for all outpatient care and 19.9 percent for inpatient care." viewBox="0 0 230 80" width="100%" height="80" style={{ display: "block" }}>
        <text x="5" y="10" fill="#65707C" fontSize="6.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">SPENDING GAP · OAXACA–BLINDER SPLIT</text>
        {rows.map((r, i) => {
          const y = 18 + i * 17;
          const uw = (r.u / 100) * w;
          return (
            <g key={r.label}>
              <text x="5" y={y + 8.5} fill={ink} fontSize="6.3" fontFamily="'JetBrains Mono', monospace" fontWeight="700">{r.label}</text>
              <rect x={x0} y={y} width={w - uw} height="11" rx="3" fill="#E8E3D8" />
              <rect x={x0 + w - uw} y={y} width={uw} height="11" rx="3" fill={accentColor} stroke={ink} strokeWidth="1" />
              <text x={x0 + w + 5} y={y + 8.5} fill={ink} fontSize="7.5" fontFamily="'Outfit', sans-serif" fontWeight="900">{r.u}%</text>
            </g>
          );
        })}
        <rect x={x0} y="70" width="7" height="6" rx="1.5" fill="#E8E3D8" />
        <text x={x0 + 10} y="75.5" fill="#65707C" fontSize="5.6" fontFamily="'JetBrains Mono', monospace">EXPLAINED</text>
        <rect x={x0 + 58} y="70" width="7" height="6" rx="1.5" fill={accentColor} stroke={ink} strokeWidth=".8" />
        <text x={x0 + 68} y="75.5" fill="#65707C" fontSize="5.6" fontFamily="'JetBrains Mono', monospace">UNEXPLAINED</text>
      </svg>
    );
  }

  if (projectId === 6) {
    const px = (d) => 18 + ((d + 5) / 25) * 150;
    const py = (b) => 44 - b * 0.36;
    const line = (arr) => arr.map((b, i) => `${px(i - 5).toFixed(1)},${py(b).toFixed(1)}`).join(" ");
    return (
      <svg role="img" aria-label="Cumulative abnormal returns around 5,012 analyst revisions: stocks with upgrades rise about 44 basis points and stocks with downgrades fall about 13 basis points in the five days before the revision date." viewBox="0 0 230 80" width="100%" height="80" style={{ display: "block" }}>
        <text x="5" y="10" fill="#65707C" fontSize="6.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">CUM. ABNORMAL RETURN AROUND REVISIONS</text>
        <line x1={px(-5)} y1={py(0)} x2={px(20)} y2={py(0)} stroke="rgba(29,34,46,.22)" strokeWidth="1" />
        <rect x={px(-5)} y="14" width={px(0) - px(-5)} height="58" fill={accentColor} opacity=".22" />
        <line x1={px(0)} y1="14" x2={px(0)} y2="72" stroke={ink} strokeWidth="1.1" strokeDasharray="2 2" />
        <polyline points={line(H3_UP)} fill="none" stroke="#1c5cab" strokeWidth="1.8" strokeLinejoin="round" />
        <polyline points={line(H3_DOWN)} fill="none" stroke="#b8302f" strokeWidth="1.8" strokeLinejoin="round" />
        <text x={px(20) + 3} y={py(76.8) + 2} fill="#1c5cab" fontSize="6.3" fontFamily="'JetBrains Mono', monospace" fontWeight="800">UPGRADE</text>
        <text x={px(20) + 3} y={py(-30.4) + 2} fill="#b8302f" fontSize="6.3" fontFamily="'JetBrains Mono', monospace" fontWeight="800">DOWNGRADE</text>
        <text x={px(0) + 3} y="68" fill={ink} fontSize="5.8" fontFamily="'JetBrains Mono', monospace" fontWeight="700">REVISION DAY</text>
        <text x={px(-5) + 2} y="78" fill="#65707C" fontSize="5.6" fontFamily="'JetBrains Mono', monospace">← PRICES MOVE FIRST</text>
        <text x={px(20)} y="78" textAnchor="end" fill="#65707C" fontSize="5.6" fontFamily="'JetBrains Mono', monospace">DAY +20</text>
      </svg>
    );
  }

  return null;
}

function EmployeeEvidencePanel() {
  return (
    <div className="project-evidence project-evidence--finance">
      <div className="project-evidence__heading">
        <span>THE SIGNAL</span>
        <span>AmbitionBox × Refinitiv</span>
      </div>
      <svg role="img" aria-label="Research design: quarterly changes in employee work-life-balance ratings are compared with next-quarter returns above the Nifty 500. The main estimate is a 3.11 percentage point higher excess return per one-point rating fall." viewBox="0 0 720 130" className="project-evidence__svg">
        <defs>
          <marker id="finance-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#1D222E" /></marker>
        </defs>
        <rect x="14" y="19" width="208" height="86" rx="12" fill="#FFF4CE" stroke="rgba(29,34,46,.15)" />
        <text x="31" y="43" fill="#626977" fontSize="11" fontFamily="'JetBrains Mono', monospace" fontWeight="700">WORK-LIFE BALANCE</text>
        <text x="31" y="76" fill="#1D222E" fontSize="25" fontFamily="'Outfit', sans-serif" fontWeight="900">−0.27 points</text>
        <text x="31" y="93" fill="#626977" fontSize="11" fontFamily="'Outfit', sans-serif">one standard deviation lower</text>
        <line x1="242" y1="61" x2="358" y2="61" stroke="#1D222E" strokeWidth="1.8" markerEnd="url(#finance-arrow)" />
        <text x="255" y="47" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace">ASSOCIATED WITH</text>
        <rect x="379" y="19" width="324" height="86" rx="12" fill="#EAF5EC" stroke="rgba(29,34,46,.15)" />
        <text x="398" y="43" fill="#626977" fontSize="11" fontFamily="'JetBrains Mono', monospace" fontWeight="700">NEXT-QUARTER EXCESS RETURN</text>
        <text x="398" y="78" fill="#1D222E" fontSize="31" fontFamily="'Outfit', sans-serif" fontWeight="900">+0.83 pp</text>
        <text x="545" y="77" fill="#087D79" fontSize="11" fontFamily="'JetBrains Mono', monospace" fontWeight="700">p &lt; .01</text>
        <text x="398" y="94" fill="#626977" fontSize="10" fontFamily="'Outfit', sans-serif">Firm and quarter fixed effects · Nifty 500 benchmark</text>
      </svg>
      <div className="project-evidence__foot">Association from the main panel estimate; it does not establish a cause.</div>
    </div>
  );
}

function GlucoseEvidencePanel() {
  const start = 228;
  const width = 310;
  const max = 24;
  const rows = [
    { label: "WITHIN-PARTICIPANT · CGM-ASSISTED", value: 8.68, note: "8.68 ± 4.96 · n=10", color: "#E7A16D" },
    { label: "NEW PARTICIPANTS · CGM-ASSISTED", value: 3.94, note: "3.94 ± 0.70 · n=5", color: "#72A18A" },
    { label: "HEART-RATE-ONLY · CROSS-DEVICE", value: 20.94, note: "20.94 ± 6.05 · n=16", color: "#E27D78" },
  ];
  return (
    <div className="project-evidence project-evidence--glucose">
      <div className="project-evidence__heading">
        <span>THREE EXPERIMENTS · 5-MINUTE HORIZON</span>
        <span>RMSE · mg/dL · LOWER IS BETTER</span>
      </div>
      <svg role="img" aria-label="Three glucose experiments: within-participant CGM-assisted RMSE 8.68 plus or minus 4.96 across 10 participants; new-participant CGM-assisted RMSE 3.94 plus or minus 0.70 across 5 participants; heart-rate-only cross-device RMSE 20.94 plus or minus 6.05 across 16 participants, near the 20.30 mean-predictor baseline." viewBox="0 0 720 182" className="project-evidence__svg">
        {[0, 5, 10, 15, 20].map((v) => <g key={v}><line x1={start + v / max * width} y1="24" x2={start + v / max * width} y2="157" stroke="rgba(29,34,46,.09)" strokeWidth="1" /><text x={start + v / max * width} y="175" textAnchor="middle" fill="#68717E" fontSize="10" fontFamily="'JetBrains Mono', monospace">{v}</text></g>)}
        {rows.map((row, i) => {
          const y = 52 + i * 46;
          return <g key={row.label}>
            <text x="12" y={y - 6} fill="#424B57" fontSize="10" fontFamily="'JetBrains Mono', monospace" fontWeight="700">{row.label}</text>
            <rect x={start} y={y} width={row.value / max * width} height="17" rx="5" fill={row.color} />
            <text x={start + row.value / max * width + 9} y={y + 13} fill="#1D222E" fontSize="12" fontFamily="'Outfit', sans-serif" fontWeight="800">{row.note}</text>
          </g>;
        })}
        <line x1={start + 20.3 / max * width} y1="120" x2={start + 20.3 / max * width} y2="157" stroke="#1D222E" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x="716" y="129" textAnchor="end" fill="#1D222E" fontSize="8" fontFamily="'JetBrains Mono', monospace" fontWeight="700">MEAN BASELINE · 20.30</text>
      </svg>
      <div className="project-evidence__foot">CGM-assisted results use measured glucose history. The heart-rate-only transfer result is at the mean-predictor baseline.</div>
    </div>
  );
}

function LoopedLMEvidencePanel() {
  const rows = [
    { b: "GSM8K", n: 300, cf: 65.3, ours: 75.3, orc: 82.3 },
    { b: "MATH-500", n: 100, cf: 36.0, ours: 49.0, orc: 57.0 },
    { b: "HUMANEVAL+", n: 163, cf: 31.9, ours: 55.8, orc: 61.3 },
    { b: "MBPP+", n: 150, cf: 36.7, ours: 55.3, orc: 54.0 },
  ];
  const start = 150, width = 470, max = 100;
  const X = (v) => start + (v / max) * width;
  const series = [
    { k: "cf", label: "Copy-forward (standard fix)", fill: "#E8E3D8" },
    { k: "ours", label: "Our learned translator", fill: "#a29bfe" },
    { k: "orc", label: "True deep memory (upper bound)", fill: "none" },
  ];
  return (
    <div className="project-evidence project-evidence--looped">
      <div className="project-evidence__heading">
        <span>SAME EXIT RULE (CONFIDENCE 0.9) · TEST SETS</span>
        <span>ACCURACY % · HIGHER IS BETTER</span>
      </div>
      <svg role="img" aria-label="Accuracy with early exit at confidence 0.9. GSM8K: copy-forward 65.3, translator 75.3, true memory 82.3. MATH-500: 36, 49, 57. HumanEval plus: 31.9, 55.8, 61.3. MBPP plus: 36.7, 55.3, 54.0." viewBox="0 0 720 264" className="project-evidence__svg">
        {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={X(v)} y1="14" x2={X(v)} y2="212" stroke="rgba(29,34,46,.08)" /><text x={X(v)} y="228" textAnchor="middle" fill="#68717E" fontSize="10" fontFamily="'JetBrains Mono', monospace">{v}</text></g>)}
        {rows.map((r, i) => {
          const y = 22 + i * 49;
          return (
            <g key={r.b}>
              <text x="10" y={y + 14} fill="#1D222E" fontSize="12" fontFamily="'JetBrains Mono', monospace" fontWeight="800">{r.b}</text>
              <text x="10" y={y + 28} fill="#68717E" fontSize="10" fontFamily="'JetBrains Mono', monospace">n = {r.n}</text>
              <rect x={start} y={y} width={X(r.cf) - start} height="13" rx="4" fill="#E8E3D8" />
              <text x={X(r.cf) + 6} y={y + 10.5} fill="#626977" fontSize="10.5" fontFamily="'Outfit', sans-serif" fontWeight="700">{r.cf}</text>
              <rect x={start} y={y + 17} width={X(r.ours) - start} height="15" rx="4" fill="#a29bfe" stroke="#1D222E" strokeWidth="1.3" />
              <line x1={X(r.orc)} y1={y - 3} x2={X(r.orc)} y2={y + 35} stroke="#1D222E" strokeWidth="1.6" strokeDasharray="3 3" />
              <text x={Math.max(X(r.ours), X(r.orc)) + 8} y={y + 29} fill="#1D222E" fontSize="12.5" fontFamily="'Outfit', sans-serif" fontWeight="900">{r.ours}</text>
            </g>
          );
        })}
        {series.map((s, i) => (
          <g key={s.k} transform={`translate(${150 + i * 190}, 256)`}>
            {s.k === "orc"
              ? <line x1="0" y1="-4" x2="14" y2="-4" stroke="#1D222E" strokeWidth="1.6" strokeDasharray="3 3" />
              : <rect x="0" y="-9" width="14" height="10" rx="2" fill={s.fill} stroke={s.k === "ours" ? "#1D222E" : "none"} />}
            <text x="20" y="0" fill="#424B57" fontSize="10" fontFamily="'Outfit', sans-serif" fontWeight="700">{s.label}</text>
          </g>
        ))}
      </svg>
      <div className="project-evidence__foot">The dashed line is a cheating upper bound that hands later tokens the real deep-loop memory. Fixed 4 loops scores 86.3 / 57.0 / 62.6 / 55.3 at roughly twice the compute.</div>
    </div>
  );
}

function GenderEvidencePanel() {
  const rows = [
    { label: "OUTPATIENT · RURAL", u: 48.1 },
    { label: "OUTPATIENT · URBAN", u: 37.9 },
    { label: "OUTPATIENT · ALL", u: 37.8 },
    { label: "INPATIENT · ALL", u: 19.9 },
  ];
  const start = 180, width = 230;
  return (
    <div className="project-evidence project-evidence--gender">
      <div className="project-evidence__heading">
        <span>WHAT THE GAP IS MADE OF</span>
        <span>50,217 PEOPLE · CITIZENS SURVEY 2022–23</span>
      </div>
      <svg role="img" aria-label="Left: Oaxaca–Blinder unexplained share of the gender spending gap: rural outpatient 48.1 percent, urban outpatient 37.9, all outpatient 37.8, inpatient 19.9. Right: women spend 15.8 percent less at public outpatient facilities, p below 0.001, and 0.2 percent less at private facilities, not significant." viewBox="0 0 720 215" className="project-evidence__svg">
        <text x="10" y="16" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace" fontWeight="700">UNEXPLAINED SHARE (OAXACA–BLINDER)</text>
        {rows.map((r, i) => {
          const y = 34 + i * 36;
          const uw = (r.u / 100) * width;
          return (
            <g key={r.label}>
              <text x="10" y={y + 12} fill="#1D222E" fontSize="10.5" fontFamily="'JetBrains Mono', monospace" fontWeight="700">{r.label}</text>
              <rect x={start} y={y} width={width - uw} height="17" rx="4" fill="#E8E3D8" />
              <rect x={start + width - uw} y={y} width={uw} height="17" rx="4" fill="#55efc4" stroke="#1D222E" strokeWidth="1.2" />
              <text x={start + width + 8} y={y + 13} fill="#1D222E" fontSize="13" fontFamily="'Outfit', sans-serif" fontWeight="900">{r.u}%</text>
            </g>
          );
        })}
        <rect x={start} y="182" width="11" height="9" rx="2" fill="#E8E3D8" />
        <text x={start + 16} y="190" fill="#626977" fontSize="10" fontFamily="'Outfit', sans-serif">explained by income, insurance, caste, facility…</text>
        <rect x={start} y="198" width="11" height="9" rx="2" fill="#55efc4" stroke="#1D222E" />
        <text x={start + 16} y="206" fill="#626977" fontSize="10" fontFamily="'Outfit', sans-serif">unexplained</text>

        <line x1="476" y1="10" x2="476" y2="205" stroke="rgba(29,34,46,.12)" />
        <text x="498" y="16" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace" fontWeight="700">WOMEN vs MEN · OUTPATIENT SPEND</text>
        <line x1="498" y1="46" x2="712" y2="46" stroke="rgba(29,34,46,.25)" />
        <text x="498" y="40" fill="#68717E" fontSize="9" fontFamily="'JetBrains Mono', monospace">0%</text>
        <rect x="520" y="46" width="62" height={15.8 * 7.5} rx="4" fill="#55efc4" stroke="#1D222E" strokeWidth="1.2" />
        <text x="551" y={46 + 15.8 * 7.5 + 18} textAnchor="middle" fill="#1D222E" fontSize="15" fontFamily="'Outfit', sans-serif" fontWeight="900">−15.8%</text>
        <text x="551" y={46 + 15.8 * 7.5 + 32} textAnchor="middle" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace">PUBLIC · p&lt;.001</text>
        <rect x="628" y="46" width="62" height="3" rx="1" fill="#1D222E" />
        <text x="659" y="72" textAnchor="middle" fill="#1D222E" fontSize="15" fontFamily="'Outfit', sans-serif" fontWeight="900">−0.2%</text>
        <text x="659" y="86" textAnchor="middle" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace">PRIVATE · n.s.</text>
      </svg>
      <div className="project-evidence__foot">Male coefficients as the reference group; significance of the unexplained part from bootstrapped standard errors. Facility gaps are OLS coefficients on log spending with income, insurance, caste and state controls.</div>
    </div>
  );
}

function RevisionEvidencePanel() {
  const left = 60, right = 640, top = 24, bottom = 196;
  const px = (d) => left + ((d + 5) / 25) * (right - left);
  const py = (b) => top + ((90 - b) / 150) * (bottom - top);
  const line = (arr) => arr.map((b, i) => `${px(i - 5).toFixed(1)},${py(b).toFixed(1)}`).join(" ");
  return (
    <div className="project-evidence project-evidence--revision">
      <div className="project-evidence__heading">
        <span>5,012 DATED ANALYST REVISIONS · NIFTY 500 · 2018–2026</span>
        <span>CUMULATIVE ABNORMAL RETURN · BPS</span>
      </div>
      <svg role="img" aria-label="Cumulative abnormal returns from 5 days before to 20 days after analyst consensus revisions. Upgrades: plus 44 basis points by the day before, plus 58 on the day, plus 77 by day 20. Downgrades: minus 13, minus 18, minus 30. Most of the move happens before analysts revise." viewBox="0 0 720 230" className="project-evidence__svg">
        <rect x={px(-5)} y={top} width={px(0) - px(-5)} height={bottom - top} fill="#fab1a0" opacity=".25" />
        <text x={px(0) + 14} y={py(30)} fill="#1D222E" fontSize="11" fontFamily="'JetBrains Mono', monospace" fontWeight="800">← UPGRADE–DOWNGRADE GAP BUILT IN THE 5 DAYS BEFORE</text>
        <text x={px(0) + 14} y={py(30) + 16} fill="#1D222E" fontSize="13" fontFamily="'Outfit', sans-serif" fontWeight="900">+60.8 bps · permutation p = 0.001</text>
        {[-30, 0, 30, 60, 90].map((v) => <g key={v}><line x1={left} y1={py(v)} x2={right} y2={py(v)} stroke={v === 0 ? "rgba(29,34,46,.35)" : "rgba(29,34,46,.08)"} /><text x={left - 8} y={py(v) + 3.5} textAnchor="end" fill="#68717E" fontSize="10" fontFamily="'JetBrains Mono', monospace">{v > 0 ? `+${v}` : v}</text></g>)}
        {[-5, 0, 5, 10, 15, 20].map((d) => <text key={d} x={px(d)} y={bottom + 16} textAnchor="middle" fill="#68717E" fontSize="10" fontFamily="'JetBrains Mono', monospace">{d > 0 ? `+${d}` : d}</text>)}
        <line x1={px(0)} y1={top} x2={px(0)} y2={bottom} stroke="#1D222E" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x={px(0) + 6} y={bottom - 8} fill="#1D222E" fontSize="10" fontFamily="'JetBrains Mono', monospace" fontWeight="700">DAY 0 · CONSENSUS CHANGES</text>
        <polyline points={line(H3_UP)} fill="none" stroke="#1c5cab" strokeWidth="2.6" strokeLinejoin="round" />
        <polyline points={line(H3_DOWN)} fill="none" stroke="#b8302f" strokeWidth="2.6" strokeLinejoin="round" />
        <text x={right + 8} y={py(76.8) + 4} fill="#1c5cab" fontSize="11" fontFamily="'Outfit', sans-serif" fontWeight="900">Upgrades</text>
        <text x={right + 8} y={py(-30.4) + 4} fill="#b8302f" fontSize="11" fontFamily="'Outfit', sans-serif" fontWeight="900">Downgrades</text>
        <text x={(left + right) / 2} y={bottom + 32} textAnchor="middle" fill="#626977" fontSize="10" fontFamily="'JetBrains Mono', monospace">TRADING DAYS RELATIVE TO THE REVISION</text>
      </svg>
      <div className="project-evidence__foot">Abnormal returns against the Nifty 500. The pre-revision spread is tested with two-way clustered errors and a permutation test; after the revision the drift is small and concentrated in firms followed by only 1–2 analysts.</div>
    </div>
  );
}

export function ProjectEvidencePanel({ projectId }) {
  const Panel = { 1: EmployeeEvidencePanel, 2: GlucoseEvidencePanel, 4: LoopedLMEvidencePanel, 5: GenderEvidencePanel, 6: RevisionEvidencePanel }[projectId];
  return Panel ? <Panel /> : null;
}
