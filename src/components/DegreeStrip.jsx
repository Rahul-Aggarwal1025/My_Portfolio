/* Homepage: a slim band after Skills that opens /degree */
import DSEB from "../data/dseb_courses.json";
import { AREAS } from "../data/courseLinks";
import { linkTo } from "../siteNav";
import "../styles/degree-strip.css";

const LANE_C = { ilgc: "#00cec9", code: "#74b9ff", maths: "#55efc4", ai: "#6c5ce7", econ: "#1D222E", biz: "#fdcb6e", make: "#ff7675", persp: "#b2bec3" };

export function MiniMap({ tall = false }) {
  const { courses: C, sems: S, lanes: L } = DSEB;
  const W = 560, x0 = 8, colW = (W - x0 - 8) / S.length;
  const y = (i) => 12 + i * (tall ? 40 : 15);
  const pos = {};
  L.forEach((l, li) => S.forEach((s, si) => {
    const list = C.filter((c) => c.lane === l.id && c.sem === s.id);
    list.forEach((c, k) => { pos[c.code] = [x0 + si * colW + (colW * (k + 0.5)) / list.length, y(li)]; });
  }));
  return (
    <svg viewBox={`0 0 ${W} ${y(L.length - 1) + 12}`} className="ds-map" aria-hidden="true">
      {L.map((l) => {
        const pts = C.filter((c) => c.lane === l.id).map((c) => pos[c.code]).sort((a, b) => a[0] - b[0]);
        return (
          <g key={l.id}>
            {pts.length > 1 && <path d={"M" + pts.map((p) => p.join(" ")).join(" L")} stroke={LANE_C[l.id]} strokeWidth={tall ? 7 : 4} fill="none" strokeLinecap="round" />}
            {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={tall ? 7 : 3.6} fill="#fff" stroke="#1D222E" strokeWidth={tall ? 3 : 1.6} />)}
          </g>
        );
      })}
    </svg>
  );
}

export default function DegreeStrip() {
  const n = (a) => DSEB.courses.filter((c) => c.area === a).length;
  return (
    <section className="ds" aria-label="The degree">
      <a className="ds-card" href="/degree" onClick={linkTo("/degree")}>
        <div className="ds-txt">
          <span className="ds-k">The degree behind the work</span>
          <h2>{DSEB.courses.length} courses, <em>three disciplines</em>, one map.</h2>
          <div className="ds-areas">
            {["ds", "econ", "biz"].map((a) => <span key={a}><i style={{ background: AREAS[a].c }} />{AREAS[a].name} · {n(a)}</span>)}
          </div>
        </div>
        <MiniMap />
        <span className="ds-go">See the degree <b aria-hidden="true">→</b></span>
      </a>
    </section>
  );
}
