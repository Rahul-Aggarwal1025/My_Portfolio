/* Animated sample funnel: 1.72M reviews down to 181 firms */
import { useInViewOnce } from "../hooks";

const STAGES = [
  { n: "1.72M", label: "employee reviews scraped", w: 100, reviews: true },
  { n: "1,833", label: "listed firms matched to a review page", w: 100 },
  { n: "212", label: "≥15 reviews in ≥26 of 28 quarters", w: (212 / 1833) * 100 },
  { n: "192", label: "complete price history and Refinitiv ID", w: (192 / 1833) * 100 },
  { n: "181", label: "after a manual audit removed 11 bad matches", w: (181 / 1833) * 100, final: true },
];

export default function Funnel({ compact = false }) {
  const [ref, seen] = useInViewOnce(0.25);
  return (
    <figure ref={ref} className={`bf ${compact ? "bf--compact" : ""} ${seen ? "is-in" : ""}`} aria-label="Sample funnel from 1.72 million reviews to 181 firms">
      {!compact && <figcaption className="bf-cap">The sample, step by step</figcaption>}
      <ol className="bf-list">
        {STAGES.map((s, i) => (
          <li key={i} className={`bf-row ${s.reviews ? "is-reviews" : ""} ${s.final ? "is-final" : ""}`} style={{ "--w": `${Math.max(s.w, 4)}%`, "--d": `${i * 140}ms` }}>
            <span className="bf-bar"><span className="bf-fill" /></span>
            <span className="bf-n">{s.n}</span>
            {!compact && <span className="bf-l">{s.label}</span>}
          </li>
        ))}
      </ol>
      {!compact && <p className="bf-foot">Bar lengths for firms are to scale (1,833 = full width). The review bar is a different unit.</p>}
    </figure>
  );
}
