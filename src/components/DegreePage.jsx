/* ── /degree: the B.Tech DSEB, mapped ────────────────────────────────
   Data: src/data/dseb_courses.json (from the Founder's Day showcase).
   Links to skills and projects: src/data/courseLinks.js
──────────────────────────────────────────────────────────────────── */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DSEB from "../data/dseb_courses.json";
import { AREAS, byCode, COURSE_PROJECTS, PROJECT_COURSES } from "../data/courseLinks";
import { PROJECT_ROUTES, pathFor } from "../projectRoutes";
import { linkTo } from "../siteNav";
import { useBlogFonts } from "../blog/hooks";
import "../styles/degree.css";

const { courses: C, sems: SEMS, lanes: LANES, edges: EDGES } = DSEB;
const ORDER = C.map((c) => c.code);

const LANE_C = {
  ilgc: "#00cec9", code: "#74b9ff", maths: "#55efc4", ai: "#6c5ce7",
  econ: "#1D222E", biz: "#fdcb6e", make: "#ff7675", persp: "#b2bec3",
};
const SOURCE_NOTE = {
  title: "Short summary only; the full outline isn't public yet.",
  lecture: "Drawn from the first lecture, not a full outline.",
  partial: "Partial outline.",
  project: "My own ILGC work, shown as an overview. Detailed results stay with the team.",
};
const credits = C.reduce((s, c) => s + (c.cr || 0), 0);

const PREV = Object.fromEntries(ORDER.map((k) => [k, EDGES.filter(([, t]) => t === k).map(([f]) => f)]));
const NEXT = Object.fromEntries(ORDER.map((k) => [k, EDGES.filter(([f]) => f === k).map(([, t]) => t)]));

/* ── Three circles ── */
function Venn({ onOpen, lit }) {
  const circ = [
    { cx: 310, cy: 240, a: "ds", t: "Data science", q: "What does the data say?", tx: 40, ty: 22, anchor: "start" },
    { cx: 530, cy: 240, a: "econ", t: "Economics", q: "Why do people and firms act this way?", tx: 800, ty: 22, anchor: "end" },
    { cx: 420, cy: 420, a: "biz", t: "Business", q: "So what should a firm decide?", tx: 40, ty: 600, anchor: "start" },
  ];
  const anchors = { ds: [228, 196], econ: [625, 205], dsecon: [420, 180], dsbiz: [318, 400], econbiz: [522, 400], all: [420, 308] };
  const labelled = new Set(["dsecon", "dsbiz", "econbiz", "all", "econ"]);
  const groups = {};
  C.forEach((c) => { if (c.region !== "found") (groups[c.region] = groups[c.region] || []).push(c); });
  const dots = [];
  Object.entries(groups).forEach(([r, list]) => {
    const [ax, ay] = anchors[r];
    list.forEach((c, k) => {
      let x, y;
      if (labelled.has(r)) { x = ax - 46; y = ay - ((list.length - 1) * 30) / 2 + k * 30; }
      else { const rad = 19 * Math.sqrt(k), th = k * 2.39996; x = ax + rad * Math.cos(th); y = ay + rad * Math.sin(th); }
      dots.push({ c, x, y, label: labelled.has(r) });
    });
  });
  return (
    <svg viewBox="0 0 840 640" className="dg-venn" role="img" aria-label="Courses placed by discipline: data science, economics, business and their overlaps">
      {circ.map((o) => (
        <g key={o.a}>
          <circle cx={o.cx} cy={o.cy} r="190" fill={AREAS[o.a].c} fillOpacity=".16" stroke="#1D222E" strokeWidth="2.4" />
          <text x={o.tx} y={o.ty} textAnchor={o.anchor} className="dg-venn__t">{o.t}</text>
          <text x={o.tx} y={o.ty + 20} textAnchor={o.anchor} className="dg-venn__q">{o.q}</text>
        </g>
      ))}
      <text x="228" y="296" textAnchor="middle" className="dg-venn__n">{groups.ds.length} courses: programming,</text>
      <text x="228" y="312" textAnchor="middle" className="dg-venn__n">maths, statistics, AI</text>
      {dots.map(({ c, x, y, label }) => {
        const dim = lit && !lit.has(c.code);
        return (
          <g key={c.code} className={`dg-dot ${dim ? "is-dim" : ""} ${lit?.has(c.code) ? "is-lit" : ""}`} tabIndex="0" role="button" aria-label={c.title}
            onClick={() => onOpen(c.code)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(c.code); } }}>
            <circle cx={x} cy={y} r="10" fill={AREAS[c.area].c} stroke="#1D222E" strokeWidth="1.8" />
            {label && <text x={x + 17} y={y + 5} className="dg-dot__l">{c.short}</text>}
            <title>{c.title}</title>
          </g>
        );
      })}
    </svg>
  );
}

/* ── The line map ── */
function LineMap({ onOpen, lit, hover, setHover }) {
  const x0 = 210, W = 1500, colW = [.95, .95, 1.05, 1, .95, 1.75];
  const tot = colW.reduce((a, b) => a + b, 0);
  let acc = x0;
  const colX = colW.map((w) => { const s = acc; acc += ((W - x0) * w) / tot; return [s, acc]; });
  const laneY = (i) => 66 + i * 64;
  const H = laneY(LANES.length - 1) + 56;
  const POS = {};
  LANES.forEach((L, li) => SEMS.forEach((s, si) => {
    const list = C.filter((c) => c.lane === L.id && c.sem === s.id);
    const [a, b] = colX[si];
    list.forEach((c, k) => { POS[c.code] = { x: a + ((b - a) * (k + 0.5)) / list.length, y: laneY(li) }; });
  }));
  const near = hover ? new Set([hover, ...PREV[hover], ...NEXT[hover]]) : null;
  const focus = near || lit;
  const label = (c) => {
    const words = (c.ml || c.short).split(" "); const lines = []; let cur = "";
    words.forEach((w) => { if ((cur + " " + w).trim().length > 11 && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    lines.push(cur); return lines.slice(0, 2);
  };
  const s5 = colX[5];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="dg-map" role="img" aria-label="Line map: each line is a thread of the degree, each stop a course" onMouseLeave={() => setHover(null)}>
      <rect x={s5[0] + 6} y="40" width={s5[1] - s5[0] - 12} height={H - 44} rx="12" fill="#00cec9" fillOpacity=".08" stroke="#00cec9" strokeOpacity=".4" strokeDasharray="5 5" />
      {SEMS.map((s, i) => (
        <g key={s.id}>
          <text x={(colX[i][0] + colX[i][1]) / 2} y="24" textAnchor="middle" className={`dg-map__col ${s.id === "S5" ? "is-now" : ""}`}>
            {s.name}{s.id === "S5" ? " · now" : ""}
          </text>
          <line x1={colX[i][0]} x2={colX[i][0]} y1="40" y2={H - 4} stroke="rgba(29,34,46,.1)" />
        </g>
      ))}
      {LANES.map((L, li) => {
        const pts = C.filter((c) => c.lane === L.id).map((c) => POS[c.code]).sort((p, q) => p.x - q.x);
        return (
          <g key={L.id} className={focus ? "is-faded" : ""}>
            <text x="0" y={laneY(li) + 5} className="dg-map__lane">{L.name}</text>
            {pts.length > 1 && (
              <>
                <path d={"M" + pts.map((p) => `${p.x} ${p.y}`).join(" L")} fill="none" stroke="#1D222E" strokeWidth="11" strokeLinecap="round" />
                <path d={"M" + pts.map((p) => `${p.x} ${p.y}`).join(" L")} fill="none" stroke={LANE_C[L.id]} strokeWidth="7" strokeLinecap="round" />
              </>
            )}
          </g>
        );
      })}
      {EDGES.map(([f, t]) => {
        const p = POS[f], q = POS[t];
        if (!p || !q || p.y === q.y) return null;
        const mx = (p.x + q.x) / 2;
        const on = focus && focus.has(f) && focus.has(t);
        return <path key={f + t} d={`M${p.x} ${p.y} C${mx} ${p.y} ${mx} ${q.y} ${q.x} ${q.y}`} className={`dg-map__x ${on ? "is-on" : ""} ${focus && !on ? "is-off" : ""}`} />;
      })}
      {C.map((c) => {
        const p = POS[c.code];
        const isOn = focus?.has(c.code);
        return (
          <g key={c.code} className={`dg-stop ${focus && !isOn ? "is-dim" : ""} ${isOn ? "is-on" : ""} ${hover === c.code ? "is-hover" : ""}`}
            tabIndex="0" role="button" aria-label={c.title}
            onMouseEnter={() => setHover(c.code)} onFocus={() => setHover(c.code)} onBlur={() => setHover(null)}
            onClick={() => onOpen(c.code)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(c.code); } }}>
            <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
            <circle cx={p.x} cy={p.y} r="10" className="dg-stop__c" />
            {label(c).map((ln, i) => <text key={i} x={p.x} y={p.y + 28 + i * 13.5} textAnchor="middle" className="dg-stop__t">{ln}</text>)}
          </g>
        );
      })}
    </svg>
  );
}

/* ── Course card (drawer) ── */
function CourseCard({ code, onClose, onOpen, step }) {
  const ref = useRef(null);
  const c = code ? byCode[code] : null;
  useEffect(() => { if (code) ref.current?.focus(); }, [code]);
  const sem = c && SEMS.find((s) => s.id === c.sem);
  const lane = c && LANES.find((l) => l.id === c.lane);
  const projects = c ? COURSE_PROJECTS[c.code] : [];
  return (
    <div className={`dg-drawer ${c ? "is-open" : ""}`} aria-hidden={!c} inert={!c}>
      <div className="dg-drawer__scrim" onClick={onClose} />
      {c && (
        <div className="dg-card" role="dialog" aria-modal="true" aria-label={c.title} tabIndex="-1" ref={ref} style={{ "--area": AREAS[c.area].c }}
          onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <div className="dg-card__top">
            <span className="dg-card__code">{c.code}</span>
            <div className="dg-card__step">
              <button onClick={() => step(-1)} aria-label="Previous course">←</button>
              <button onClick={() => step(1)} aria-label="Next course">→</button>
              <button onClick={onClose} aria-label="Close">×</button>
            </div>
          </div>
          <div className="dg-card__body">
            <h3>{c.title}</h3>
            <div className="dg-card__meta">
              <span>{sem.name} · {sem.sub}</span>
              {c.cr != null && <span>{c.cr} credit{c.cr === 1 ? "" : "s"}</span>}
              <span className="dg-card__area">{AREAS[c.area].name}</span>
              <span>Line: {lane.name}</span>
            </div>
            {c.about && <p className="dg-card__about">{c.about}</p>}

            {projects.length > 0 && (
              <section className="dg-card__used">
                <h4>Where I used it</h4>
                {projects.map((id) => (
                  <a key={id} href={pathFor(id)} onClick={linkTo(pathFor(id))}>
                    {PROJECT_COURSES[id].for === c.code ? "Built in this course: " : ""}<b>{PROJECT_ROUTES[id].title}</b> →
                  </a>
                ))}
              </section>
            )}

            {c.outcomes && (
              <section><h4>What it teaches you to do</h4><ul className="dg-card__outs">{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></section>
            )}
            {c.syllabus && (
              <section>
                <h4>Syllabus</h4>
                <ol className="dg-card__syl">{c.syllabus.map((o) => <li key={o}>{o}</li>)}</ol>
                {c.syllabusNote && <p className="dg-card__note">{c.syllabusNote}</p>}
              </section>
            )}
            {c.tools && (
              <section><h4>Tools</h4><div className="dg-tags">{c.tools.map((t) => <span key={t}>{t}</span>)}</div></section>
            )}
            {(PREV[c.code].length > 0 || NEXT[c.code].length > 0) && (
              <section className="dg-card__links">
                {PREV[c.code].length > 0 && (
                  <div><h4>Builds on</h4><div className="dg-tags">{PREV[c.code].map((k) => <button key={k} onClick={() => onOpen(k)}>{byCode[k].short}</button>)}</div></div>
                )}
                {NEXT[c.code].length > 0 && (
                  <div><h4>Leads to</h4><div className="dg-tags">{NEXT[c.code].map((k) => <button key={k} onClick={() => onOpen(k)}>{byCode[k].short}</button>)}</div></div>
                )}
              </section>
            )}
            {SOURCE_NOTE[c.src] && <p className="dg-card__src">{SOURCE_NOTE[c.src]}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DegreePage() {
  useBlogFonts();
  const [open, setOpen] = useState(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    return byCode[h] ? h : null;
  });
  const [trace, setTrace] = useState(null);
  const [hover, setHover] = useState(null);
  const [list, setList] = useState(ORDER);
  useEffect(() => { document.title = "The degree | Rahul Aggarwal"; }, []);

  // A link to /degree#CODE while already here opens that course
  useEffect(() => {
    const on = () => { const h = decodeURIComponent(window.location.hash.slice(1)); if (byCode[h]) setOpen(h); };
    window.addEventListener("hashchange", on);
    window.addEventListener("popstate", on);
    return () => { window.removeEventListener("hashchange", on); window.removeEventListener("popstate", on); };
  }, []);

  // Keep the open course in the URL so a card can be shared
  useEffect(() => {
    const url = window.location.pathname + (open ? `#${open}` : "");
    window.history.replaceState(window.history.state, "", url);
  }, [open]);

  const openCourse = useCallback((code, from = ORDER) => { setList(from.includes(code) ? from : ORDER); setOpen(code); }, []);
  const step = (d) => {
    const i = list.indexOf(open);
    setOpen(list[(i + d + list.length) % list.length]);
  };
  const lit = useMemo(() => (trace ? new Set(PROJECT_COURSES[trace].courses) : null), [trace]);

  const found = C.filter((c) => c.region === "found");
  const areaCount = (a) => C.filter((c) => c.area === a).length;

  return (
    <div className="dg">
      {/* ── Header ── */}
      <header className="dg-head">
        <div className="dg-head__rule">
          <span><i />Plaksha University</span>
          <span>B.Tech · Data Science, Economics &amp; Business</span>
          <span>Batch of 2024 · Semester 5</span>
        </div>
        <h1 className="dg-title">The degree, <em>mapped.</em></h1>
        <p className="dg-sub">
          Five semesters and a summer of Data Science, Economics &amp; Business: every course, how they
          feed each other, and where each one turned into real work. Tap any course to open it.
        </p>
        <div className="dg-stats">
          <div><b>{C.length}</b><span>courses</span></div>
          <div><b>{credits}</b><span>credits listed</span></div>
          <div><b>{LANES.length}</b><span>threads</span></div>
          <div><b>{Object.keys(PROJECT_COURSES).length}</b><span>projects built on them</span></div>
        </div>
      </header>

      {/* ── Venn ── */}
      <section className="dg-sec dg-sec--venn">
        <div className="dg-sec__txt">
          <span className="dg-k">01 · What DSEB is</span>
          <h2>Three ways to answer one question</h2>
          <p>Every problem gets looked at three ways. The most interesting courses sit where the circles overlap.</p>
          <ul className="dg-legend">
            {["ds", "econ", "biz", "build"].map((a) => (
              <li key={a}><i style={{ background: AREAS[a].c }} /><b>{AREAS[a].name}</b><span>{areaCount(a)} courses</span></li>
            ))}
          </ul>
          <div className="dg-found">
            <h4>Underneath all three: engineering and the humanities</h4>
            <div className="dg-tags">
              {found.map((c) => <button key={c.code} onClick={() => openCourse(c.code, found.map((f) => f.code))}>{c.short}</button>)}
            </div>
          </div>
        </div>
        <div className="dg-panel"><Venn onOpen={(k) => openCourse(k)} lit={lit} /></div>
      </section>

      {/* ── Line map ── */}
      <section className="dg-sec dg-sec--map">
        <div className="dg-sec__head">
          <div>
            <span className="dg-k">02 · How it connects</span>
            <h2>The DSEB line map</h2>
            <p>Each line is a thread of the degree and each stop a course. Dashed links show where one course feeds another. Hover a stop to see its links.</p>
          </div>
        </div>
        <div className="dg-trace" role="group" aria-label="Trace a project through the degree">
          <span>Trace a project:</span>
          {Object.keys(PROJECT_COURSES).map((id) => (
            <button key={id} className={trace === id ? "on" : ""} aria-pressed={trace === id} onClick={() => setTrace(trace === id ? null : id)}>
              {PROJECT_ROUTES[id].title}
            </button>
          ))}
          {trace && (
            <a className="dg-trace__go" href={pathFor(trace)} onClick={linkTo(pathFor(trace))}>Open the project →</a>
          )}
        </div>
        <div className="dg-panel dg-panel--map">
          <div className="dg-scroll"><LineMap onOpen={(k) => openCourse(k)} lit={lit} hover={hover} setHover={setHover} /></div>
        </div>
        <p className="dg-swipe">Swipe sideways to see every semester →</p>
      </section>

      {/* ── Semesters ── */}
      <section className="dg-sec">
        <div className="dg-sec__head">
          <div>
            <span className="dg-k">03 · The journey</span>
            <h2>Start wide, then go deep</h2>
            <p>A shared core of programming, maths, physics, design, AI and the humanities; then statistics, machine learning and microeconomics; then causal inference, finance, firms and deep learning.</p>
          </div>
        </div>
        <div className="dg-scroll">
          <div className="dg-sems">
            {SEMS.map((s) => {
              const items = C.filter((c) => c.sem === s.id);
              return (
                <div key={s.id} className={`dg-semcol ${s.id === "S5" ? "is-now" : ""}`}>
                  <h3>{s.name}<small>{s.sub}</small></h3>
                  <span className="dg-semcol__n">{items.length} course{items.length === 1 ? "" : "s"}{s.id === "S5" ? " · now" : ""}</span>
                  {items.map((c) => (
                    <button key={c.code} onClick={() => openCourse(c.code, items.map((i) => i.code))} className={lit && !lit.has(c.code) ? "is-dim" : ""}>
                      <i style={{ background: AREAS[c.area].c }} />
                      <span>{c.short}<em>{c.code}</em></span>
                      {COURSE_PROJECTS[c.code].length > 0 && <b title="Used in a project">★</b>}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        <p className="dg-note">★ marks a course that one of my projects was built on.</p>
      </section>

      {/* ── Onward ── */}
      <section className="dg-end">
        <a href="/blog/halfway-through-dseb" onClick={linkTo("/blog/halfway-through-dseb")}>
          <span>On the blog</span><b>Halfway through DSEB</b><i>What five semesters look like from the inside →</i>
        </a>
        <a href="/#projects" onClick={linkTo("#projects")}>
          <span>Where it went</span><b>The projects</b><i>Six pieces of work built on these courses →</i>
        </a>
      </section>

      <CourseCard code={open} onClose={() => setOpen(null)} onOpen={(k) => openCourse(k, list)} step={step} />
    </div>
  );
}
