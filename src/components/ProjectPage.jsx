/* ─── Project detail data ─────────────────────────────────────────── */
import { lazy, Suspense } from "react";
import { ProjectEvidencePanel } from "./ProjectEvidence";
import "../styles/project-evidence.css";

// Project-specific interactive pages (loaded on demand so the homepage stays light)
const CUSTOM_PAGES = {
  1: lazy(() => import("./projects/SentimentProject")),
  2: lazy(() => import("./projects/GlucoseProject")),
  3: lazy(() => import("./projects/SolarProject")),
  4: lazy(() => import("./projects/LoopedLMProject")),
  5: lazy(() => import("./projects/GenderProject")),
  6: lazy(() => import("./projects/RevisionProject")),
};

const projectDetails = {
  1: {
    title: "Employee Sentiment & Stock Returns",
    tag: "Empirical Finance",
    emoji: "📈",
    sub: "Personnel Finance Research · Working paper v4 · November 2026",
    accentColor: "#fdcb6e",
    pinColor: "#E53935",
    metrics: [
      { label: "AmbitionBox Reviews", value: "895,893" },
      { label: "Listed Firms", value: "181" },
      { label: "Main Estimate Sample", value: "4,131 firm-quarters" },
      { label: "Effect per 1 SD WLB Drop", value: "+0.83 pp" },
    ],
    overview: "The study links employee reviews to quarterly stock returns for 181 Indian listed firms from 2018 to 2025. It finds that a decline in work-life-balance ratings is associated with higher excess returns in the following quarter, the opposite sign from prior US findings. The paper is a working draft, and the result does not establish why the relationship occurs.",
    sections: [
      {
        heading: "Question & research design",
        body: "A balanced panel tracks 181 firms across 28 fiscal quarters, FY2019–FY2025. The main specification uses firm and quarter fixed effects, controls for company size, profitability, sales growth, prior returns, and review volume, and compares returns with the Nifty 500. It contains 4,131 firm-quarter observations across 180 firms with complete controls.",
      },
      {
        heading: "Main result",
        body: "A one-point fall in work-life-balance rating is associated with a 3.11 percentage-point higher next-quarter excess return (p < 0.01). A one-standard-deviation fall, 0.27 rating points, corresponds to +0.83 percentage points. The estimate describes an association, not a causal effect.",
      },
      {
        heading: "Portfolio comparison",
        body: "Sorting firms by rating changes gives a 2.16% quarterly spread between the quintile with the largest work-life-balance falls and the quintile with the largest rises (Newey–West t = 3.14). The spread is positive in 77% of 26 quarters. Value weighting reduces it to 1.16% and makes it statistically insignificant, so the result is concentrated among smaller firms. Turnover and trading costs also reduce the investable spread.",
      },
      {
        heading: "Checks & open questions",
        body: "The finding survives the paper’s Romano–Wolf multiple-testing adjustment (p = 0.026), a within-quarter permutation test (p = 0.004), additional return-risk controls, and an Indian four-factor alpha of 0.61% per month (t = 2.86). The pre-registered out-of-sample estimates keep a similar sign and size, though that period alone is imprecise. Analysts cut revenue and earnings forecasts after work-life-balance ratings fall, and the proposed busy-firm and cost-cutting explanations fail their direct tests. The mechanism remains unresolved.",
      },
    ],
    stack: ["Python", "pandas", "statsmodels", "Two-Way Fixed Effects", "Fama–MacBeth", "Refinitiv Eikon", "AmbitionBox", "Nifty 500"],
    status: "Working paper",
  },
  2: {
    title: "Non-Invasive Glucose Monitoring",
    tag: "Wearables / DL",
    emoji: "🩺",
    sub: "Wearable Signals & Deep Learning Research · In progress",
    accentColor: "#ff7675",
    pinColor: "#6c5ce7",
    metrics: [
      { label: "Participants", value: "142 · 2 datasets" },
      { label: "Aligned 5-Min Records", value: "377,223" },
      { label: "Forecast Horizon", value: "5 minutes" },
      { label: "HR-Only vs Mean Baseline", value: "20.94 vs 20.30" },
    ],
    overview: "This project tests whether wrist-wearable signals can help estimate glucose. The investor briefing combines AI-READI (126 participants, Garmin) and BIG IDEAs (16 participants, Empatica), both paired with Dexcom G6 continuous glucose monitors. The two cohorts contribute 377,223 aligned five-minute records. Heart-rate-only transfer across devices is near the zero-skill mean-predictor baseline, so current results do not demonstrate non-invasive glucose measurement.",
    sections: [
      {
        heading: "Leakage-safe data alignment",
        body: "Each row is anchored to a CGM reading. Heart-rate features use only the preceding five minutes, (t − 5 min, t], and exclude future data. Glucose is never interpolated, missing heart-rate values stay blank, and 0 bpm non-wear is excluded. The final datasets contain 340,325 AI-READI rows and 36,898 BIG IDEAs rows.",
      },
      {
        heading: "CGM-assisted forecasts",
        body: "At a five-minute horizon, PPG_AI2 within-participant forecasting reaches 8.68 ± 4.96 mg/dL RMSE across 10 participants. PPG_AI3 on new participants reaches 3.94 ± 0.70 mg/dL across five participants, with a range of 3.11 to 4.92. These experiments use measured CGM history as model input, so they are not heart-rate-only estimates.",
      },
      {
        heading: "Heart-rate-only cross-device test",
        body: "A GRU(32) trained on AI-READI and tested on BIG IDEAs reaches 20.94 ± 6.05 mg/dL RMSE across 16 participants, compared with a 20.30 mg/dL participant-mean baseline. That is 1.03× the baseline, indicating no predictive skill in this setup. The test uses no participant or device overlap, but each test participant is fine-tuned on the first 80% of their CGM record before evaluation on the final 20%.",
      },
      {
        heading: "Next step & limits",
        body: "The planned next step is a prototype that records raw red and infrared PPG at 100 Hz, followed by a proposed controlled study with 25 participants and about 250 recording hours. The prototype is in development and has not been clinically validated. Device timing, motion, missing wearable data, and the current need for CGM calibration remain important limits.",
      },
    ],
    stack: ["Python", "GRU(32)", "LSTM", "AI-READI", "BIG IDEAs", "Dexcom G6", "Garmin", "Empatica", "Raw PPG (100 Hz)"],
    status: "In Progress · not validated",
  },
  3: {
    title: "Solar Irradiance Forecasting",
    tag: "ML / Data Eng",
    emoji: "☀️",
    sub: "ML & Data Engineering Project · Jan 2026 – May 2026",
    accentColor: "#00cec9",
    pinColor: "#0984e3",
    metrics: [
      { label: "Model R²", value: "0.87" },
      { label: "Test MAE", value: "39.2 W/m²" },
      { label: "Resolution", value: "Hourly" },
      { label: "Sources Merged", value: "CPCB + ERA5 + Sat" },
    ],
    overview: "A machine learning and data engineering pipeline forecasting solar irradiance across India by integrating pollution, weather, and satellite datasets.",
    sections: [
      {
        heading: "LSTM Forecasting Performance",
        body: "Predicted solar irradiance across India with R² of 0.87 and MAE of 39.2 W/m² using an LSTM model.",
      },
      {
        heading: "Geospatial-Temporal Merging",
        body: "Integrated CPCB pollution, ERA5 weather, and satellite data at hourly resolution through geospatial-temporal merging.",
      },
      {
        heading: "Unified Station × Timestamp Pipeline",
        body: "Powered scalable energy modeling by engineering a unified station × timestamp dataset of pollution, weather, and satellite features.",
      },
    ],
    stack: ["Python", "LSTM", "pandas", "scikit-learn", "CPCB", "ERA5", "Satellite Data"],
    status: "Completed",
  },

  4: {
    title: "Early Exit for Looped Language Models",
    tag: "Deep Learning / LLMs",
    emoji: "🧠",
    sub: "Deep Learning course project · Team of 5 (Group 28) · Oct – Nov 2026",
    accentColor: "#a29bfe",
    pinColor: "#6c5ce7",
    metrics: [
      { label: "Base Model", value: "Ouro-1.4B · 4 loops" },
      { label: "Translator Size", value: "76M params" },
      { label: "vs Copy-Forward (paired)", value: "131 wins · 21 losses" },
      { label: "Avg Gain at Equal Compute", value: "+6.3 points" },
    ],
    role: "I led the early-exit and memory track: diagnosed why early exit breaks, designed and trained every translator variant, ran 20+ experiment runs on a shared SLURM GPU cluster under weekly quotas, and built the grading and statistics pipeline behind each number.",
    links: [{ label: "Code on GitHub", href: "https://github.com/Rahul-Aggarwal1025/DL_Group_28" }],
    overview: "Looped language models run the same layers several times for every token, so easy tokens could stop early and save compute. In Ouro-1.4B, 89–96% of tokens already have their final answer after the first loop. But a token that stops early never writes its memory (the key-value cache) for the deeper loops, and later tokens that go deeper read those holes. The usual fix, copying the last memory forward, drops GSM8K accuracy from 82 to 65. This project trains a small network that predicts the missing memory instead.",
    sections: [
      {
        heading: "Finding the real problem",
        body: "Before building anything I ran a diagnostic: when later tokens are given the true deep-loop memory, early exit at about 1.7 loops is nearly lossless (GSM8K 82.3 vs 86.3 at a full 4 loops). Stop decisions were already almost perfect token by token; the errors came from hard tokens reading the faked memory of easy ones. That moved the project from “when to stop” to “what to write”.",
      },
      {
        heading: "The method",
        body: "Ouro stays frozen. A translator network takes a token’s memory at the loop where it stopped and predicts its memory for the skipped loops, trained end to end with a KL loss against the full 4-loop model. Pruning it to rank 64 without the hidden-state input gave a 76M-parameter version, 5× smaller than the 378M one, with the same accuracy (paired sign test 30 vs 29, p = 1.0). It costs 0.01–0.03 of a loop per exit.",
      },
      {
        heading: "Results",
        body: "On held-out test sets (GSM8K, MATH-500, HumanEval+, MBPP+) the translator beats copy-forward on 131 problems and loses on 21 (p < 0.001). Counting its own compute, it sits on average 6.3 points above the line joining fixed 1–4 loops, with the biggest gain on HumanEval+ (+15.1). It ties fixed 2 loops and does not reach 3–4 loops.",
      },
      {
        heading: "Honest negatives",
        body: "Accuracy stopped improving at a held-out KL of about 0.074 across three architectures, which I traced to the translator memorising its training texts. A context-aware branch, a native memory writer, an extra KV loss and a learned risk gate (correlation 0.91 with translator error) were each tested against a pre-set pass rule and did not help. In wall-clock on a laptop GPU the Python prototype is not yet faster than 4 loops; the translator takes about 45% of the time.",
      },
    ],
    stack: ["Python", "PyTorch", "Ouro-1.4B", "KV cache", "KL distillation", "Low-rank pruning", "SLURM / HPC", "EvalPlus", "Paired sign tests"],
    status: "Final benchmark complete",
  },
  5: {
    title: "Gender Gap in Healthcare Spending",
    tag: "Econometrics",
    emoji: "⚖️",
    sub: "DS3006 Advanced Statistics · Mar 2026 – May 2026",
    accentColor: "#55efc4",
    pinColor: "#00a383",
    metrics: [
      { label: "Individuals", value: "50,217" },
      { label: "Coverage", value: "125 districts · 29 states/UTs" },
      { label: "Gap Left Unexplained", value: "19.9–48.1%" },
      { label: "Robustness Checks", value: "12" },
    ],
    role: "I took the project from raw survey microdata to a full research report: cleaning and coding the Citizens Survey, choosing the models, six analysis phases in Python, the 12-check robustness battery, and the write-up.",
    links: [{ label: "Code & report on GitHub", href: "https://github.com/Rahul-Aggarwal1025/Gender_gap_in_Healthcare_Analysis" }],
    overview: "Do women in India receive less healthcare, or have less spent on them once they get it? Using the nationally representative Citizens Survey 2022–23, the study separates the decision to seek care from the amount spent, then measures how much of the gender gap observable factors such as income, insurance and caste can explain.",
    sections: [
      {
        heading: "Two-part hurdle model",
        body: "Health spending has many zeros (16% of outpatient and 59% of inpatient observations), so a probit models whether any money is spent and an OLS on log spending with HC3 robust errors models how much. Women are 1.82 points less likely to be hospitalised, and spend 4.8% less on outpatient and 7.1% less on inpatient care once they access it, after controlling for income, education, insurance, caste and 28 state fixed effects.",
      },
      {
        heading: "Oaxaca–Blinder decomposition",
        body: "The decomposition splits the gap into differences in characteristics and differences in how those characteristics are rewarded. Between 19.9% and 48.1% of the spending gap stays unexplained, the most for rural outpatient care. Results are reported under male, female and pooled reference groups to handle the index-number problem, with bootstrapped standard errors.",
      },
      {
        heading: "Where the gap lives",
        body: "Within public facilities women spend 15.8% less (p < 0.001); within private facilities the gap is zero (p = 0.927), and quality scores are equal in both. That points to provider behaviour in the public system rather than patient preference. About 995 women in the sample are missing from health insurance relative to the male rate, 648 of them from Ayushman Bharat (odds ratio 0.870).",
      },
      {
        heading: "Robustness & limits",
        body: "Multilevel models put 23.9% of outpatient spending variance between districts, and controls barely move it. Twelve checks (clustered errors, GLM Gamma, logit vs probit, rural/urban and insured subsamples, winsorising, age limits, reference groups) leave the findings intact, and household autonomy is ruled out as a mechanism. The data are cross-sectional, so these are associations, not causal effects.",
      },
    ],
    stack: ["Python", "pandas", "statsmodels", "linearmodels", "Probit / OLS (HC3)", "Oaxaca–Blinder", "Mixed-effects models", "Bootstrap"],
    status: "Completed",
  },
  6: {
    title: "Analyst Revisions vs Earnings Surprises",
    tag: "Corporate Finance",
    emoji: "🏦",
    sub: "BU3001 Corporate Finance · Team of 3 · Sep 2026 – Dec 2026",
    accentColor: "#fab1a0",
    pinColor: "#d35400",
    metrics: [
      { label: "Firms Pulled from LSEG", value: "857" },
      { label: "Announcement Panel", value: "3,345 · 266 firms" },
      { label: "Dated Revision Events", value: "5,012" },
      { label: "Surprise Effect (3-day)", value: "+0.98 pp per SD" },
    ],
    role: "In a team of three I owned data collection and all of the analysis: an automated LSEG/Refinitiv pipeline for 857 firms, a point-in-time Nifty 500 universe rebuilt from 18 half-yearly AMFI lists, the cleaning and panel builds, and every regression and event study.",
    overview: "Do changes in analysts’ earnings forecasts tell investors more than the earnings surprise itself? US evidence on post-earnings drift and forecast revisions motivates the question; this project tests it for Indian listed firms from January 2018 to June 2026.",
    sections: [
      {
        heading: "Building the data",
        body: "Pulled daily prices, daily and monthly consensus estimates, quarterly actuals and fundamentals for 857 firms. Fixed a universe gap where 68 firms had changed ISIN, removed 1,147 duplicate price rows and screened out consensus data errors. The final panels hold 3,345 earnings announcements across 266 firms with at least 3 analysts, and 44,163 firm-months across 757 firms.",
      },
      {
        heading: "Surprises beat revisions",
        body: "Regressing abnormal returns on the standardised surprise and the 3-month revision with quarter fixed effects, a one-SD surprise moves the 3-day announcement return by +0.98 pp (t = 8.28) and the following 60-day drift by +0.47 pp (t = 2.18). The revision coefficient is close to zero in both, and a Wald test rejects equal effects at announcement (p < 0.001). The main hypothesis is not supported, and the paper reports it that way.",
      },
      {
        heading: "Prices lead analysts",
        body: "Around 5,012 dated consensus revisions, stocks being upgraded beat those being downgraded by 60.8 bps in the five days before the revision (permutation p = 0.001) and by 19.6 bps on the day (Holm-adjusted p = 0.041). After the revision the drift is small and shows up only in firms followed by 1–2 analysts (difference p = 0.036).",
      },
      {
        heading: "Checks",
        body: "Firm and two-way clustered errors, permutation tests and Holm corrections across windows; sector interaction tests (weak, mixed evidence); a revision × momentum effect that disappears once momentum is volatility-scaled; and a Fama–MacBeth check confirming momentum earns +0.44% a month per SD (Newey–West t = 5.09).",
      },
    ],
    stack: ["Python", "pandas", "statsmodels", "LSEG / Refinitiv API", "Event study", "Fixed-effects panels", "Fama–MacBeth", "Newey–West", "Permutation tests"],
    status: "Final paper in progress",
  },
};

/* ─── Project Detail Page ─────────────────────────────────────────── */
export function ProjectPage({ projectId, onBack }) {
  const Custom = CUSTOM_PAGES[projectId];
  if (Custom) {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FAF6EE", display: "grid", placeItems: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "rgba(29,34,46,.5)" }}>LOADING PROJECT…</div>}>
        <Custom onBack={onBack} />
      </Suspense>
    );
  }
  const p = projectDetails[projectId];
  if (!p) return null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAF6EE",
      backgroundImage: "linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)",
      backgroundSize: "45px 45px",
      position: "relative",
      overflowX: "hidden",
    }}>
      {/* Radial glow matching site */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.85) 0%, rgba(250,246,238,0.2) 100%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      {/* ── Header bar ── */}
      <div style={{
        position: "sticky",
        top: 0,
        background: "rgba(250,246,238,0.82)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(29,34,46,0.07)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        padding: "0 32px",
        height: "56px",
        gap: "16px",
      }}>
        <button
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontFamily: "'Outfit', sans-serif",
            fontSize: "14px",
            fontWeight: "700",
            color: "#1D222E",
            background: "#ffeaa7",
            border: "2px solid #1D222E",
            borderRadius: "6px",
            padding: "5px 14px",
            cursor: "pointer",
            transition: "background 0.2s ease, color 0.2s ease, transform 0.1s ease",
            boxShadow: "2px 2px 0px #1D222E",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "#1D222E"; e.currentTarget.style.color = "#FAF6EE"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "#ffeaa7"; e.currentTarget.style.color = "#1D222E"; }}
        >
          ← Back
        </button>

        <span style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "13px",
          fontWeight: "600",
          color: "rgba(29,34,46,0.4)",
        }}>Projects /</span>
        <span style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "13px",
          fontWeight: "800",
          color: "#1D222E",
        }}>{p.title}</span>
      </div>

      {/* ── Page content ── */}
      <div style={{
        maxWidth: "860px",
        margin: "0 auto",
        padding: "40px 32px 100px",
        position: "relative",
        zIndex: 1,
      }}>

        {/* Prominent top of content Go Back button */}
        <div style={{
          marginBottom: "28px",
          display: "flex",
          alignItems: "center",
        }}>
          <button
            onClick={onBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontFamily: "'Outfit', sans-serif",
              fontSize: "13px",
              fontWeight: "800",
              color: "#1D222E",
              background: "#ffeaa7",
              border: "1.5px solid #1D222E",
              borderRadius: "6px",
              padding: "6px 14px",
              cursor: "pointer",
              boxShadow: "2px 2px 0px #1D222E",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "3px 3px 0px #1D222E";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "2px 2px 0px #1D222E";
            }}
          >
            ← Back to Portfolio
          </button>
        </div>

        {/* Hero block */}
        <div style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "24px",
          marginBottom: "36px",
        }}>
          {/* Big emoji on a coloured badge */}
          <div style={{
            width: "72px",
            height: "72px",
            borderRadius: "16px",
            background: p.accentColor,
            border: "2.5px solid #1D222E",
            boxShadow: "4px 4px 0px #1D222E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "36px",
            flexShrink: 0,
          }}>{p.emoji}</div>

          <div>
            {/* Tag */}
            <span style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "10px",
              fontWeight: "800",
              color: p.pinColor,
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              background: `${p.accentColor}55`,
              border: `1.5px solid ${p.accentColor}`,
              borderRadius: "4px",
              padding: "3px 10px",
              display: "inline-block",
              marginBottom: "10px",
            }}>{p.tag}</span>

            <h1 style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "clamp(28px,5vw,42px)",
              fontWeight: "900",
              color: "#1D222E",
              margin: "0 0 6px",
              lineHeight: 1.1,
            }}>{p.title}</h1>

            <span style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              color: "rgba(29,34,46,0.42)",
            }}>{p.sub}</span>
          </div>
        </div>

        {/* Status pill */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
          <span style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "11px",
            fontWeight: "800",
            color: p.status === "Completed" ? "#00cec9" : "#fdcb6e",
            background: p.status === "Completed" ? "rgba(0,206,201,0.1)" : "rgba(253,203,110,0.2)",
            border: `1.5px solid ${p.status === "Completed" ? "#00cec9" : "#fdcb6e"}`,
            borderRadius: "20px",
            padding: "4px 12px",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}>
            <span style={{
              width: "6px", height: "6px", borderRadius: "50%",
              background: p.status === "Completed" ? "#00cec9" : "#fdcb6e",
              display: "inline-block",
            }} />
            {p.status}
          </span>
          {p.links && p.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-btn"
              style={{ "--accent": p.accentColor }}
            >
              {l.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>

        {/* What I did: shown first so a recruiter sees the contribution before the details */}
        {p.role && (
          <div className="project-role" style={{ "--accent": p.accentColor }}>
            <span className="project-role__label">My role</span>
            <p>{p.role}</p>
          </div>
        )}

        {/* Key metrics strip */}
        {p.metrics && (
          <div className="project-metrics-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "12px",
            marginBottom: "28px",
          }}>
            {p.metrics.map((m, idx) => (
              <div key={idx} style={{
                background: "#ffffff",
                border: "2px solid #1D222E",
                borderRadius: "8px",
                padding: "12px 14px",
                boxShadow: `3px 3px 0px ${p.accentColor}`,
              }}>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "10px",
                  fontWeight: "700",
                  color: "rgba(29,34,46,0.5)",
                  textTransform: "uppercase",
                  letterSpacing: "0.6px",
                  marginBottom: "4px",
                }}>{m.label}</div>
                <div style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: "17px",
                  fontWeight: "900",
                  color: "#1D222E",
                }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}

        <ProjectEvidencePanel projectId={projectId} />

        {/* Overview card */}
        <div style={{
          background: "#ffffff",
          border: "2px solid #1D222E",
          borderRadius: "8px",
          padding: "24px 28px",
          boxShadow: "5px 5px 0px #1D222E",
          marginBottom: "32px",
        }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "15px",
            fontWeight: "500",
            color: "rgba(29,34,46,0.78)",
            lineHeight: 1.7,
            margin: 0,
          }}>{p.overview}</p>
        </div>

        {/* Section cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginBottom: "36px" }}>
          {p.sections.map((sec, i) => (
            <div key={i} style={{
              background: "#FAF6EE",
              border: "2px solid #1D222E",
              borderRadius: "8px",
              padding: "22px 26px",
              boxShadow: "4px 4px 0px rgba(29,34,46,0.12)",
              borderLeft: `5px solid ${p.accentColor}`,
            }}>
              <h3 style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "14px",
                fontWeight: "900",
                color: "#1D222E",
                margin: "0 0 10px",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
              }}>{sec.heading}</h3>
              <p style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "14px",
                fontWeight: "500",
                color: "rgba(29,34,46,0.65)",
                lineHeight: 1.7,
                margin: 0,
              }}>{sec.body}</p>
            </div>
          ))}
        </div>

        {/* Tech stack row */}
        <div>
          <h3 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "11px",
            fontWeight: "800",
            color: "rgba(29,34,46,0.4)",
            textTransform: "uppercase",
            letterSpacing: "1.5px",
            margin: "0 0 12px",
          }}>Tech Stack</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {p.stack.map(chip => (
              <span key={chip} style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "12px",
                fontWeight: "800",
                color: "#1D222E",
                background: p.accentColor,
                border: "2px solid #1D222E",
                borderRadius: "6px",
                padding: "5px 14px",
                boxShadow: "2px 2px 0px #1D222E",
              }}>{chip}</span>
            ))}
          </div>
        </div>

        {/* Big, beautiful visual Go Back button at the bottom */}
        <div style={{
          marginTop: "60px",
          paddingTop: "32px",
          borderTop: "1px dashed rgba(29,34,46,0.12)",
          display: "flex",
          justifyContent: "center",
        }}>
          <button
            onClick={onBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontFamily: "'Outfit', sans-serif",
              fontSize: "15px",
              fontWeight: "900",
              color: "#FAF6EE",
              background: "#1D222E",
              border: "2px solid #1D222E",
              borderRadius: "8px",
              padding: "12px 24px",
              cursor: "pointer",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.15)",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "#fdcb6e";
              e.currentTarget.style.color = "#1D222E";
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "6px 6px 0px #1D222E";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "#1D222E";
              e.currentTarget.style.color = "#FAF6EE";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "4px 4px 0px rgba(0,0,0,0.15)";
            }}
          >
            ← Return to Homepage
          </button>
        </div>

      </div>
    </div>
  );
}
