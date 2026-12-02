/* Shared building blocks for the interactive project pages */
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { CodeLink } from "../CodeLink";
import { codeForTitle } from "../../projectLinks";
import { PROJECT_ROUTES } from "../../projectRoutes";
import { PROJECT_COURSES, byCode } from "../../data/courseLinks";
import { linkTo } from "../../siteNav";
import "../../styles/built-on.css";

export function Reveal({ children, delay = 0, y = 22 }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>
  );
}

export function CountUp({ to, dec = 0, prefix = "", suffix = "", dur = 1300 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    let raf; const t0 = performance.now();
    const tick = t => { const p = Math.min(1, (t - t0) / dur); setV(to * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [seen, to, dur]);
  const txt = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US");
  return <span ref={ref} className="num">{prefix}{txt}{suffix}</span>;
}

export function Head({ n, eyebrow, title, cap, right }) {
  return (
    <div className="cs-sec-head">
      <div>
        <div className="cs-eyebrow"><em>{n}</em>{eyebrow}</div>
        <h2 className="cs-h2">{title}</h2>
        {cap && <p className="cs-cap">{cap}</p>}
      </div>
      {right}
    </div>
  );
}

export function Seg({ value, onChange, options }) {
  return (
    <div className="cs-seg" role="tablist">
      {options.map(([k, l]) => <button key={k} className={value === k ? "on" : ""} onClick={() => onChange(k)} role="tab" aria-selected={value === k}>{l}</button>)}
    </div>
  );
}

export function TopBar({ title, onBack, links }) {
  return (
    <div className="cs-bar">
      <button className="cs-back" onClick={onBack}>← Back</button>
      <span className="cs-crumb">Projects / <b>{title}</b></span>
      <nav className="cs-nav">
        {links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }}>{l}</a>)}
      </nav>
      <CodeLink code={codeForTitle(title)} variant="bar" />
    </div>
  );
}

/* The courses a project was built on, linking into /degree */
function BuiltOn({ title }) {
  const id = Object.keys(PROJECT_ROUTES).find((k) => PROJECT_ROUTES[k].title === title);
  const p = id && PROJECT_COURSES[id];
  if (!p) return null;
  return (
    <div className="built-on">
      <div className="built-on__head">
        <span>Built on these courses</span>
        <a href="/degree" onClick={linkTo("/degree")}>See the whole degree →</a>
      </div>
      <div className="built-on__list">
        {p.courses.map((k) => (
          <a key={k} href={`/degree#${k}`} onClick={linkTo(`/degree#${k}`)} className={p.for === k ? "is-for" : ""}>
            <em>{k}</em><b>{byCode[k].title}</b>{p.for === k && <i>project course</i>}
          </a>
        ))}
      </div>
    </div>
  );
}

/* Footer of a project page: back button plus the code link */
export function Foot({ title, onBack }) {
  return (
    <>
    <BuiltOn title={title} />
    <div className="cs-foot">
      <button onClick={onBack}>← Return to Homepage</button>
      <CodeLink code={codeForTitle(title)} variant="foot" />
    </div>
    </>
  );
}
