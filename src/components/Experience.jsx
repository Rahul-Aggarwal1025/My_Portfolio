import { useEffect, useRef, useState } from "react";
import plakshaLogo from "../assets/plaksha_logo.png";
import leoLogo from "../assets/leo_logo.png";
import "../styles/experience.css";

/* Half-yearly all-India promotions rating, H2 2017 – Jul 2026 (aggregate, from the India Ratings Atlas) */
const PROMO_SERIES = [3.399, 3.514, 3.523, 3.538, 3.595, 3.56, 3.454, 3.545, 3.511, 3.59, 3.214, 3.172, 3.196, 3.15, 3.073, 3.071, 3.076, 3.048, 3.085];
const BREAK_AT = 10; // first half-year after Jun 2022

const experiences = [
  {
    id: "leo",
    date: "Jun 2026 – Present",
    year: "2026",
    title: "Data Science Research Intern",
    company: "LEO Lab, Plaksha University",
    image: leoLogo,
    current: true,
    accent: "mint",
    stats: [["1.7M", "reviews"], ["2,000+", "companies"], ["7", "external sources"]],
    bullets: [
      "Built a 1.7M-review dataset covering 2,000+ Indian companies by linking AmbitionBox reviews with Refinitiv financial and stock data.",
      "Found promotion ratings fell 0.41 points after mid-2022 while salary ratings stayed steady; the drop was twice as large in tech.",
      "Linking seven external sources to test how layoffs, hiring demand, company finances, and wage hikes relate to review trends.",
    ],
    tools: ["Python", "pandas", "Web scraping", "Refinitiv", "Panel data"],
    project: 1,
  },
  {
    id: "dei",
    date: "Mar 2026",
    year: "2026",
    title: "Research Intern",
    company: "Plaksha University",
    image: plakshaLogo,
    accent: "peach",
    stats: [["15–20", "page report"], ["Sole", "author"]],
    bullets: [
      "Created a publication-ready 15–20 page DEI Impact Report from multi-source metrics, tables, and visuals.",
      "Synthesized the findings into key DEI trends and case studies for the university.",
    ],
    tools: ["Multi-source metrics", "Tables", "Data visualisation", "Reporting"],
  },
];

/* Positions of responsibility (from the resume) */
const clubs = [
  {
    id: "kartavya",
    icon: "🤝",
    accent: "sun",
    role: "Member",
    name: "Kartavya",
    kind: "Community Service Club",
    date: "Jan 2025 – Jan 2026",
    bullets: [
      "Supported community sessions for underprivileged students in Punjab, helping design the outreach materials and branding.",
      "Co-developed the club’s brand kit: logo, typography and templates.",
      "Worked with the design team to drive engagement and turnout at events.",
    ],
    tags: ["Social service", "Outreach", "Brand kit"],
  },
  {
    id: "cydef",
    icon: "🛡️",
    accent: "lav",
    role: "Member",
    name: "CYDEF",
    kind: "Cyber Defence Club",
    date: "Jan 2025 – Apr 2025",
    bullets: [
      "Raised campus-wide cybersecurity awareness with creatives and social-media campaigns.",
      "Co-planned and ran club events alongside the design team.",
    ],
    tags: ["Cybersecurity awareness", "Campaign design", "Events"],
  },
];

function Clubs() {
  const [ref, seen] = useSeen();
  return (
    <div ref={ref} className={`xp-clubs ${seen ? "is-seen" : ""}`}>
      <div className="xp-clubs__head">
        <span>Positions of responsibility</span>
        <h3>Clubs &amp; community</h3>
      </div>
      <div className="xp-clubs__grid">
        {clubs.map((c, i) => (
          <article key={c.id} className={`xp-club xp-club--${c.accent}`} style={{ "--i": i }}>
            <span className="xp-tape" aria-hidden="true" />
            <header>
              <div className="xp-club__icon" aria-hidden="true">{c.icon}</div>
              <div>
                <span className="xp-date">{c.date}</span>
                <h4>{c.role} · {c.name}</h4>
                <p>{c.kind}</p>
              </div>
            </header>
            <ul className="xp-bullets">{c.bullets.map(b => <li key={b}>{b}</li>)}</ul>
            <div className="xp-tools">{c.tags.map(t => <span key={t}>{t}</span>)}</div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* Awards & recognition (from the resume) */
const awards = [
  { icon: "🏆", accent: "sun", kind: "Hackathon", title: "1st place · FinTech Track", org: "DotSlash Hackathon, Plaksha University", prize: "₹25,000",
    text: "Built CashMark, a supplier payment-tracking and credit-scoring platform, in a 24-hour sprint." },
  { icon: "🎨", accent: "lav", kind: "Design", title: "Best Design Track", org: "Designathon, Thapar University",
    text: "High-fidelity Figma prototypes of a premium OTT-style streaming app with AI-driven search and recommendations." },
  { icon: "📰", accent: "mint", kind: "Writing", title: "Published article", org: "The Morung Express",
    text: "Co-authored a piece on the psychological and behavioural effects of meditation, turning research into plain language." },
];

function Awards() {
  const [ref, seen] = useSeen();
  return (
    <div ref={ref} className={`xp-clubs xp-awards ${seen ? "is-seen" : ""}`}>
      <div className="xp-clubs__head">
        <span>Recognition</span>
        <h3>Awards &amp; wins</h3>
      </div>
      <div className="xp-awards__grid">
        {awards.map((a, i) => (
          <article key={a.title} className={`xp-club xp-club--${a.accent}`} style={{ "--i": i }}>
            <span className="xp-tape" aria-hidden="true" />
            <div className="xp-award__top">
              <div className="xp-club__icon" aria-hidden="true">{a.icon}</div>
              {a.prize ? <span className="xp-award__prize">{a.prize}</span> : <span className="xp-date">{a.kind}</span>}
            </div>
            <h4>{a.title}</h4>
            <p className="xp-award__org">{a.org}</p>
            <p className="xp-award__text">{a.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* Bold every figure in a bullet (1.7M, 2,000+, 0.41, 15–20 …) */
function withFigures(text) {
  return text.split(/((?<![\w-])\d[\d,.]*(?:–\d+)?[%MK+]*)/g).map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : part
  );
}

function useSeen() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function PromotionsSpark() {
  const W = 300, H = 120, L = 8, R = 8, T = 18, B = 22;
  const lo = 2.95, hi = 3.65;
  const sx = i => L + i / (PROMO_SERIES.length - 1) * (W - L - R);
  const sy = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const d = PROMO_SERIES.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  const bx = (sx(BREAK_AT - 1) + sx(BREAK_AT)) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="xp-spark" role="img" aria-label="All-India promotions rating, half-yearly: steady near 3.5 until mid-2022, then a drop to about 3.1">
      <rect x={bx} y={T - 6} width={W - R - bx} height={H - T - B + 6} className="xp-spark__after" />
      <line x1={bx} x2={bx} y1={T - 10} y2={H - B} className="xp-spark__break" />
      <text x={bx + 5} y={T - 1} className="xp-spark__label">MID-2022</text>
      <path d={d} className="xp-spark__line" pathLength="1" />
      <circle cx={sx(PROMO_SERIES.length - 1)} cy={sy(PROMO_SERIES[PROMO_SERIES.length - 1])} r="4.5" className="xp-spark__dot" />
      <text x={L} y={H - 6} className="xp-spark__axis">2017</text>
      <text x={W - R} y={H - 6} className="xp-spark__axis" textAnchor="end">2026</text>
    </svg>
  );
}

function ReportStack() {
  return (
    <div className="xp-report" aria-hidden="true">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="xp-report__page" style={{ "--i": i }}>
          {i === 3 && <>
            <b>DEI Impact Report</b>
            <span className="xp-report__bars"><i style={{ height: "40%" }} /><i style={{ height: "70%" }} /><i style={{ height: "55%" }} /><i style={{ height: "85%" }} /></span>
            <span className="xp-report__lines"><i /><i /><i /></span>
          </>}
        </div>
      ))}
    </div>
  );
}

function ExperienceCard({ experience, index, onProjectOpen }) {
  const [ref, seen] = useSeen();
  const e = experience;
  return (
    <li ref={ref} className={`xp-item xp-item--${e.accent} ${seen ? "is-seen" : ""}`} style={{ "--i": index }}>
      <div className="xp-rail" aria-hidden="true">
        <span className={`xp-node ${e.current ? "xp-node--live" : ""}`} />
      </div>
      <article className="xp-card">
        <span className="xp-tape" aria-hidden="true" />
        <header className="xp-card__head">
          <div className="xp-logo"><img src={e.image} alt="" /></div>
          <div className="xp-card__titles">
            <div className="xp-card__meta">
              <span className="xp-date">{e.date}</span>
              {e.current && <span className="xp-live"><i />Current</span>}
            </div>
            <h3>{e.title}</h3>
            <p className="xp-company">{e.company}</p>
          </div>
        </header>

        <div className="xp-card__body">
          <div className="xp-card__text">
            <ul className="xp-bullets">
              {e.bullets.map(b => <li key={b}>{withFigures(b)}</li>)}
            </ul>
            <div className="xp-tools">{e.tools.map(t => <span key={t}>{t}</span>)}</div>
          </div>

          <aside className="xp-panel">
            <div className="xp-stats">
              {e.stats.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
            </div>
            {e.id === "leo" ? (
              <>
                <div className="xp-panel__label">Promotions rating · all India · half-yearly</div>
                <PromotionsSpark />
                {onProjectOpen && e.project && (
                  <button className="xp-link" onClick={() => onProjectOpen(e.project)}>See the full atlas in the project →</button>
                )}
              </>
            ) : (
              <>
                <div className="xp-panel__label">Written, built and designed end to end</div>
                <ReportStack />
              </>
            )}
          </aside>
        </div>
      </article>
    </li>
  );
}

export default function Experience({ onProjectOpen }) {
  return (
    <section id="experience" className="experience-section">
      <div className="experience-section__inner">
        <header className="experience-section__header">
          <svg className="xp-star" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M9 1 L10.2 7.2 L16.5 9 L10.2 10.8 L9 17 L7.8 10.8 L1.5 9 L7.8 7.2 Z" />
          </svg>
          <h2>
            Work{" "}
            <span className="xp-h2-tag"><span>Experience</span></span>
          </h2>
          <svg className="xp-zigzag" width="72" height="10" viewBox="0 0 72 10" aria-hidden="true">
            <polyline points="0,5 9,1 18,9 27,1 36,9 45,1 54,9 63,1 72,5" />
          </svg>
          <p>Research roles focused on data, people, and the questions that connect them, plus the clubs I give my time to.</p>
        </header>
        <ol className="xp-list">
          {experiences.map((experience, index) => (
            <ExperienceCard key={experience.id} experience={experience} index={index} onProjectOpen={onProjectOpen} />
          ))}
        </ol>
        <Clubs />
        <Awards />
      </div>
    </section>
  );
}
