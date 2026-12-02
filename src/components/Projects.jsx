import { useState, useEffect, useRef } from "react";
import { ProjectCardFigure } from "./ProjectEvidence";
import "../styles/project-evidence.css";
import { CodeLink } from "./CodeLink";
import { codeFor } from "../projectLinks";

/* ─── Cozy, Hand-Drawn Notebook Collage Palette ──────────────────────
   Backdrop:    #FAF6EE  (warm cream)
   Ink:         #1D222E  (deep navy-black)
   Gold/Yellow: #fdcb6e  (Project Alpha - Neural Spec)
   Cyan/Teal:   #00cec9  (Project Beta - Web Spec)
   Coral/Red:   #ff7675  (Project Gamma - System Spec)
──────────────────────────────────────────────────────────────────── */

const projects = [
  {
    id: 1,
    tag: "Empirical Finance",
    title: "Employee Sentiment & Stock Returns",
    sub: "Empirical Finance Research",
    desc: "895,893 employee reviews across 181 firms. Lower work-life-balance ratings are associated with higher next-quarter excess returns.",
    chips: ["Python", "statsmodels", "Refinitiv", "Nifty 500"],
    evidence: { label: "Largest WLB-fall vs rise quintile spread", value: "+2.16% / quarter", note: "Newey–West t = 3.14" },
    emoji: "📈",
    color: "#fdcb6e", // warm gold
    featured: true,
    tabLabel: "ALPHA.FIN",
  },
  {
    id: 4,
    tag: "Deep Learning / LLMs",
    title: "Early Exit for Looped Language Models",
    sub: "PyTorch · HPC research project",
    desc: "A 76M-parameter network that rebuilds the memory a 1.4B looped LLM skips when tokens stop early. Beats the standard fix 131 wins to 21.",
    chips: ["PyTorch", "LLMs", "SLURM / HPC", "KV cache"],
    emoji: "🧠",
    color: "#a29bfe", // soft lavender
    featured: true,
    tabLabel: "LOOP.LM",
  },
  {
    id: 5,
    tag: "Econometrics",
    title: "Gender Gap in Healthcare Spending",
    sub: "Applied Econometrics Research",
    desc: "50,217 people across 29 states. Women spend 4.8–7.1% less on care, and up to 48% of the gap has no observable explanation.",
    chips: ["Python", "Oaxaca–Blinder", "Hurdle model"],
    emoji: "⚖️",
    color: "#55efc4", // mint
    tabLabel: "GENDER.EQ",
  },
  {
    id: 2,
    tag: "Wearables / DL",
    title: "Non-Invasive Glucose Monitoring",
    sub: "Wearables & Deep Learning Research",
    desc: "142 participants and 377,223 aligned readings. CGM-assisted results are promising; heart-rate-only transfer remains near baseline.",
    chips: ["Python", "GRU(32)", "AI-READI", "BIG IDEAs"],
    evidence: { label: "Heart-rate-only transfer vs mean baseline", value: "20.94 vs 20.30 mg/dL", note: "RMSE · 16 people · cross-device test" },
    emoji: "🩺",
    color: "#ff7675", // warm coral
    tabLabel: "GLUCO.DL",
  },
  {
    id: 3,
    tag: "ML / Data Eng",
    title: "Solar Irradiance Forecasting",
    sub: "ML & Data Engineering Project",
    desc: "An hourly pipeline joining CPCB air-quality stations, ERA5 weather and sun geometry across India. The LSTM reached R² 0.87 and MAE 39.2 W/m² on 2025.",
    chips: ["Python", "LSTM", "ERA5", "CPCB", "Playwright"],
    emoji: "☀️",
    color: "#00cec9", // warm cyan
    tabLabel: "SOLAR.SYS",
  },
  {
    id: 6,
    tag: "Corporate Finance",
    title: "Analyst Revisions vs Earnings Surprises",
    sub: "Empirical Corporate Finance",
    desc: "Built an 8-year Nifty 500 panel from LSEG. Earnings surprises move prices; analyst revisions add nothing, and prices move before analysts revise.",
    chips: ["Python", "statsmodels", "LSEG", "Event study"],
    emoji: "🏦",
    color: "#fab1a0", // peach
    tabLabel: "REV.SURP",
  },

];

/* Paper tilt per card position, so each page of the carousel looks hand-placed */
const PAPER_TILT = ["-1.5deg", "1.2deg", "-0.8deg"];

/* ─── Cozy Spec Folder Card Component ────────────────────────────── */
function ProjectCard({ project, index, onClick }) {
  const [hovered, setHovered] = useState(false);

  // Render hand-drawn micro-animated diagrams (cozy telemetry themed to each project!)
  const renderCozyTelemetry = () => {
    if (project.id !== 3) {
      return <ProjectCardFigure projectId={project.id} accentColor={project.color} />;
    }
    if (project.id === 3) {
      return (
        <svg width="100%" height="60" viewBox="0 0 200 60" style={{ display: "block" }}>
          {/* Rotating Cozy Sun on the left */}
          <g transform="translate(35, 30)">
            {/* Sun Core */}
            <circle cx="0" cy="0" r="7" fill="#00cec9" stroke="#1D222E" strokeWidth="1.8" />
            {/* Ray structure rotating */}
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
              <line x1="0" y1="-12" x2="0" y2="-10" stroke="#1D222E" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="0" y1="10" x2="0" y2="12" stroke="#1D222E" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="-12" y1="0" x2="-10" y2="0" stroke="#1D222E" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="10" y1="0" x2="12" y2="0" stroke="#1D222E" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="-8" y1="-8" x2="-7" y2="-7" stroke="#1D222E" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="7" y1="7" x2="8" y2="8" stroke="#1D222E" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="8" y1="-8" x2="7" y2="-7" stroke="#1D222E" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="-7" y1="7" x2="-8" y2="8" stroke="#1D222E" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          </g>

          {/* Sketchy Solar Irradiance Daily Wave Curve */}
          <line x1="70" y1="46" x2="185" y2="46" stroke="#1D222E" strokeWidth="1.5" strokeDasharray="3 3" />

          <path d="M 70 46 Q 127 12 185 46" fill="none" stroke="#1D222E" strokeWidth="2" strokeLinecap="round" />

          <circle r="3.5" fill="#00cec9" stroke="#1D222E" strokeWidth="1.5">
            <animateMotion
              path="M 70 46 Q 127 12 185 46"
              dur="4s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Real-time Telemetry readouts */}
          <text x="72" y="12" fontFamily="'JetBrains Mono', monospace" fontSize="6.3" fontWeight="900" fill="#1D222E">
            R²: 0.87 · MAE: 39.2 W/m²
          </text>
          <text x="72" y="55" fontFamily="'JetBrains Mono', monospace" fontSize="5.5" fontWeight="700" fill="rgba(29,34,46,0.5)">
            LSTM · CPCB + ERA5 + SUN
          </text>
        </svg>
      );
    }
    return null;
  };

  const defaultRot = PAPER_TILT[index % PAPER_TILT.length];

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${project.featured ? "featured " : ""}project: ${project.title}`}
      className={`project-clipboard ${hovered ? "is-hovered" : ""} ${project.featured ? "is-featured" : ""}`}
      style={{
        position: "relative",
        "--accent": project.color,
        width: "290px",
        height: "375px",
        background: "#CBA375", // Masonite wooden clipboard tan texture
        backgroundImage: "radial-gradient(circle at 50% 50%, #D4AE85 0%, #B89265 100%)", // High-fidelity wood grain gradient!
        border: "2.2px solid #1D222E",
        borderRadius: "14px",
        boxShadow: hovered ? "8px 8px 0px #1D222E" : "5px 5px 0px #1D222E",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        zIndex: hovered ? 10 : 2,
        padding: "0px", // Padded by absolute paper positioning
      }}
    >
      {/* The one "open" cue per clipboard: a button on the clipboard's bottom edge (never clipped by the paper) */}
      <span
        className="clipboard-open"
        aria-hidden="true"
        style={{
          background: hovered ? "#1D222E" : project.color,
          color: hovered ? "#FAF6EE" : "#1D222E",
        }}
      >
        {project.cta || "Open project"}
        <span className="clipboard-open__arrow">{"→"}</span>
      </span>

      {/* Code link on the top wood edge */}
      <CodeLink code={codeFor(project.id)} variant="card" />

      {/* 1. Metal Spring Clip (Steel Hardware) absolute at top center */}
      <div
        style={{
          position: "absolute",
          top: "-12px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 5,
          pointerEvents: "none",
        }}
      >
        <svg width="60" height="26" viewBox="0 0 60 26" fill="none" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.18))" }}>
          {/* Spring clip plate */}
          <path
            d="M 6,24 L 54,24 Q 56,24 56,20 L 52,4 Q 51,1 48,1 L 12,1 Q 9,1 8,4 L 4,20 Q 4,24 6,24 Z"
            fill={project.featured ? project.color : "#DFE6E9"}
            stroke="#1D222E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Fastener rivet left */}
          <circle cx="16" cy="18" r="2.5" fill="#FAF6EE" stroke="#1D222E" strokeWidth="1.5" />
          <circle cx="16" cy="18" r="0.8" fill="#1D222E" />
          {/* Fastener rivet right */}
          <circle cx="44" cy="18" r="2.5" fill="#FAF6EE" stroke="#1D222E" strokeWidth="1.5" />
          <circle cx="44" cy="18" r="0.8" fill="#1D222E" />
          {/* Spring tension loop center */}
          <rect x="25" y="4" width="10" height="4" rx="2" fill="#74B9FF" stroke="#1D222E" strokeWidth="1.5" />
        </svg>
      </div>

      {/* 2. Clipped Paper Spec Sheet */}
      <div
        style={{
          position: "absolute",
          inset: "34px 10px 10px",
          background: "#FFFDF0", // Drawing paper warm yellow-white
          backgroundImage: `linear-gradient(135deg, ${project.color}05 0%, transparent 100%)`,
          border: "1.8px solid #1D222E",
          borderRadius: "8px",
          padding: "16px 16px 14px 16px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxSizing: "border-box",
          zIndex: 3,
          transform: hovered ? "rotate(0deg) translateY(-2px)" : `rotate(${defaultRot})`,
          boxShadow: hovered ? "3px 6px 16px rgba(0,0,0,0.12)" : "1px 2px 6px rgba(0,0,0,0.06)",
          transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease",
          overflow: "hidden",
        }}
      >
        {/* Drafting red margin line */}
        <div
          style={{
            position: "absolute",
            left: "6px",
            top: 0,
            bottom: 0,
            width: "1px",
            borderLeft: "1px dashed rgba(229,57,53,0.2)",
            pointerEvents: "none",
          }}
        />

        {/* Paper title label block */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "8.5px",
                fontWeight: "900",
                color: "#1D222E",
                textTransform: "uppercase",
                letterSpacing: "1.2px",
                background: `${project.color}15`,
                border: `1.2px solid ${project.color}40`,
                padding: "2px 6px",
                borderRadius: "4px",
              }}
            >
              {project.tag}
            </span>
            <span style={{ fontSize: "18px" }}>{project.emoji}</span>
          </div>

          <h3
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "17.5px",
              fontWeight: "900",
              color: "#1D222E",
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            {project.title}
          </h3>

          <span
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "10.5px",
              fontWeight: "700",
              color: "rgba(29, 34, 46, 0.45)",
              display: "block",
              marginTop: "2px",
            }}
          >
            {project.sub}
          </span>

          <p
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "12px",
              fontWeight: "600",
              color: "rgba(29, 34, 46, 0.7)",
              lineHeight: 1.5,
              margin: "8px 0 0 0",
            }}
          >
            {project.desc}
          </p>
        </div>

        {/* Project-specific evidence graphic */}
        <div
          style={{
            margin: "8px 0 6px",
            background: "rgba(29, 34, 46, 0.02)",
            border: "1px dashed rgba(29, 34, 46, 0.12)",
            borderRadius: "6px",
            padding: "6px",
            boxSizing: "border-box",
            position: "relative",
          }}
        >
          {renderCozyTelemetry()}
        </div>

        {/* Chips & bottom tags */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {project.chips.map((chip) => (
              <span
                key={chip}
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "7.5px",
                  fontWeight: "800",
                  color: "#1D222E",
                  background: "rgba(29, 34, 46, 0.04)",
                  border: "1px solid rgba(29, 34, 46, 0.08)",
                  borderRadius: "4px",
                  padding: "1px 4.5px",
                }}
              >
                {chip}
              </span>
            ))}
          </div>

          {/* Action indicator line */}

        </div>
      </div>
    </div>
  );
}

/* ─── Projects Blueprint Drafting Workspace ────────────────────────── */
function Projects({ onProjectOpen }) {
  const canvasRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // ── Carousel: the first page holds the original 3 clipboards; the arrows reveal the rest ──
  const [perPage, setPerPage] = useState(3);
  const [page, setPage] = useState(0);
  const touchX = useRef(null);
  const pages = [];
  for (let i = 0; i < projects.length; i += perPage) pages.push(projects.slice(i, i + perPage));
  const pageCount = pages.length;
  const current = Math.min(page, pageCount - 1);
  const goTo = (p) => setPage(((p % pageCount) + pageCount) % pageCount);
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  };
  // Keep the first visible project on screen when the number of cards per page changes
  const prevPerPage = useRef(perPage);
  useEffect(() => {
    const old = prevPerPage.current;
    if (old !== perPage) {
      setPage((p) => Math.floor((p * old) / perPage));
      prevPerPage.current = perPage;
    }
  }, [perPage]);

  const onCarouselKey = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  // Responsive boundary checks
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setIsMobile(w <= 900);
      // Tablet and up: every project visible at once in a grid. Phones: swipeable one-card carousel.
      setPerPage(w >= 760 ? projects.length : 1);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // HTML5 Live Vector Drafting Table Canvas logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    // Mouse coordinates tracker relative to drafting surface
    let mouse = { x: null, y: null };
    let targetMouse = { x: null, y: null };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      targetMouse.x = e.clientX - rect.left;
      targetMouse.y = e.clientY - rect.top;

      if (mouse.x === null) {
        mouse.x = targetMouse.x;
        mouse.y = targetMouse.y;
      }
    };

    const handleMouseLeave = () => {
      targetMouse.x = null;
      targetMouse.y = null;
    };

    const parent = canvas.parentElement;
    parent.addEventListener("mousemove", handleMouseMove);
    parent.addEventListener("mouseleave", handleMouseLeave);

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Dynamic rotation angle for compass dials
    let angle = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Interpolate mouse movement for super smooth cursor dragging sweeps!
      if (targetMouse.x !== null) {
        mouse.x += (targetMouse.x - mouse.x) * 0.12;
        mouse.y += (targetMouse.y - mouse.y) * 0.12;

        angle += 0.01;

        // Draw elegant technical drafting vector lines centered on cursor (Live Drafting Tool!)
        ctx.strokeStyle = "rgba(29, 34, 46, 0.04)";
        ctx.lineWidth = 1;

        // 1. T-Square horizontal alignment line
        ctx.beginPath();
        ctx.setLineDash([6, 6]);
        ctx.moveTo(0, mouse.y);
        ctx.lineTo(width, mouse.y);
        ctx.stroke();

        // 2. Vertical coordinate alignment line
        ctx.beginPath();
        ctx.setLineDash([6, 6]);
        ctx.moveTo(mouse.x, 0);
        ctx.lineTo(mouse.x, height);
        ctx.stroke();

        // 3. concentric compass drafting rings
        ctx.strokeStyle = "rgba(29, 34, 46, 0.05)";
        ctx.beginPath();
        ctx.setLineDash([]);
        ctx.arc(mouse.x, mouse.y, 25, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(29, 34, 46, 0.03)";
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.arc(mouse.x, mouse.y, 55, 0, Math.PI * 2);
        ctx.stroke();

        // 4. Outer sweep arc dial (Compass compass dial effect!)
        ctx.strokeStyle = "rgba(29, 34, 46, 0.04)";
        ctx.beginPath();
        ctx.setLineDash([]);
        ctx.arc(mouse.x, mouse.y, 90, angle, angle + Math.PI * 0.4);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 90, angle + Math.PI, angle + Math.PI * 1.4);
        ctx.stroke();

        // Tiny crosshair target at center
        ctx.strokeStyle = "rgba(29, 34, 46, 0.12)";
        ctx.beginPath();
        ctx.moveTo(mouse.x - 6, mouse.y);
        ctx.lineTo(mouse.x + 6, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - 6);
        ctx.lineTo(mouse.x, mouse.y + 6);
        ctx.stroke();
      } else {
        // Cursor left: clear once and stop the loop until it comes back
        mouse.x = null;
        mouse.y = null;
        running = false;
        return;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    // Only animate while the cursor is over the section
    let running = false;
    const startLoop = () => { if (!running) { running = true; animationFrameId = requestAnimationFrame(animate); } };
    parent.addEventListener("mousemove", startLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      parent.removeEventListener("mousemove", handleMouseMove);
      parent.removeEventListener("mousemove", startLoop);
      parent.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section
      id="projects"
      style={{
        background: "#FAF6EE", // Restored cozy warm cream background!
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isMobile ? "80px 24px" : "110px 24px 120px",
        position: "relative",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* Real-time vector drafting table canvas backdrop */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Blueprint grid pattern overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(29,34,46,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(29,34,46,0.02) 1px, transparent 1px)",
          backgroundSize: "45px 45px",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Cozy ambient radial backdrop lighting glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at center, rgba(255,255,255,0.7) 0%, rgba(250,246,238,0.2) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* ── Section header ── */}
      <div style={{ textAlign: "center", marginBottom: "64px", position: "relative", zIndex: 2 }}>
        {/* Cozy tech washi tape flag accent */}
        <div
          style={{
            position: "absolute",
            top: "-14px",
            left: "50%",
            transform: "translateX(-155px) rotate(-5deg)",
            width: "48px",
            height: "14px",
            background: "rgba(0, 206, 201, 0.4)",
            border: "1px solid rgba(29, 34, 46, 0.08)",
            borderRadius: "2px",
            pointerEvents: "none",
          }}
        />

        {/* Star doodle matching Experience.jsx */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          style={{
            position: "absolute",
            top: "-18px",
            right: "calc(50% - 140px)",
            opacity: 0.45,
            pointerEvents: "none",
          }}
        >
          <path d="M9 1 L10.2 7.2 L16.5 9 L10.2 10.8 L9 17 L7.8 10.8 L1.5 9 L7.8 7.2 Z" fill="#1D222E" />
        </svg>

        <h2
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(34px, 5.5vw, 54px)",
            fontWeight: "900",
            color: "#1D222E",
            margin: "0 0 16px",
            lineHeight: 1.1,
          }}
        >
          My{" "}
          <span style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                inset: "-4px -8px",
                background: "#1D222E",
                borderRadius: "4px",
                transform: "rotate(-1.5deg)",
                zIndex: 0,
              }}
            />
            <span style={{ position: "relative", zIndex: 1, color: "#ffeaa7", padding: "0 6px" }}>
              Projects
            </span>
          </span>
        </h2>

        {/* Technical doodle zigzag separator */}
        <svg
          width="72"
          height="10"
          viewBox="0 0 72 10"
          style={{
            display: "block",
            margin: "12px auto 0",
            opacity: 0.22,
            pointerEvents: "none",
          }}
        >
          <polyline
            points="0,5 9,1 18,9 27,1 36,9 45,1 54,9 63,1 72,5"
            fill="none"
            stroke="#1D222E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "16px",
            fontWeight: "600",
            color: "rgba(29, 34, 46, 0.55)",
            lineHeight: 1.6,
            maxWidth: "600px",
            margin: "24px auto 0",
          }}
        >
          Computational artifacts developed across empirical finance, econometrics, deep learning, and data engineering.
        </p>
      </div>

      {/* COZY SPEC FOLDER CAROUSEL */}
      <div
        className={`projects-carousel ${pageCount === 1 ? "is-grid" : ""}`}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        onKeyDown={onCarouselKey}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button type="button" className="projects-arrow projects-arrow--prev" onClick={prev} aria-label="Previous projects">
          <span aria-hidden="true">←</span>
        </button>

        <div className="projects-viewport">
          <div className="projects-track" style={{ transform: `translateX(-${current * 100}%)` }}>
            {pages.map((group, gi) => (
              <div
                key={gi}
                className="projects-page"
                role="group"
                aria-roledescription="slide"
                aria-label={`Projects ${gi * perPage + 1}–${gi * perPage + group.length} of ${projects.length}`}
                aria-hidden={gi !== current}
                inert={gi !== current}
              >
                {group.map((p, i) => (
                  <ProjectCard key={p.id} project={p} index={i} onClick={() => onProjectOpen(p.id)} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <button type="button" className="projects-arrow projects-arrow--next" onClick={next} aria-label="Next projects">
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Page dots + counter (only when paging) */}
      {pageCount > 1 && (
      <div className="projects-dots">
        <button type="button" className="projects-arrow projects-arrow--inline" onClick={prev} aria-label="Previous projects">
          <span aria-hidden="true">←</span>
        </button>
        {pages.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`projects-dot ${i === current ? "is-active" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`Show project page ${i + 1} of ${pageCount}`}
            aria-current={i === current}
          />
        ))}
        <span className="projects-count">{String(current + 1).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}</span>
        <button type="button" className="projects-arrow projects-arrow--inline" onClick={next} aria-label="Next projects">
          <span aria-hidden="true">→</span>
        </button>
      </div>
      )}
    </section>
  );
}

export default Projects;
