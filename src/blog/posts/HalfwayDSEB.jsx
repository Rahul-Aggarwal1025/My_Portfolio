/* Post: Halfway through DSEB
   Data: src/data/dseb_courses.json (the Founder's Day showcase, 20 Nov 2026). */
import DSEB from "../../data/dseb_courses.json";
import { AREAS } from "../../data/courseLinks";
import { pathFor } from "../../projectRoutes";
import { linkTo } from "../../siteNav";
import { useInViewOnce } from "../hooks";
import { Lead, P, H2, Pull, Mark } from "../ui";

const C = DSEB.courses;
const count = (a) => C.filter((c) => c.area === a).length;
const AREA_ORDER = ["ds", "econ", "biz", "build"];

function CourseMix() {
  const [ref, seen] = useInViewOnce(0.3);
  const max = Math.max(...DSEB.sems.map((s) => C.filter((c) => c.sem === s.id).length));
  return (
    <figure ref={ref} className={`lc hw-mix ${seen ? "is-in" : ""}`}>
      <figcaption className="lc-cap">Courses each semester, by discipline</figcaption>
      <div className="hw-mix__legend">
        {AREA_ORDER.map((a) => <span key={a}><i style={{ background: AREAS[a].c }} />{AREAS[a].name}</span>)}
      </div>
      <ol className="hw-mix__cols">
        {DSEB.sems.map((s, i) => {
          const list = C.filter((c) => c.sem === s.id);
          return (
            <li key={s.id} style={{ "--d": `${i * 110}ms` }} className={s.id === "S5" ? "is-now" : ""}>
              <span className="hw-mix__n">{list.length}</span>
              <span className="hw-mix__stack" style={{ height: `${(list.length / max) * 100}%` }}>
                {AREA_ORDER.map((a) => {
                  const n = list.filter((c) => c.area === a).length;
                  return n ? <span key={a} style={{ flexGrow: n, background: AREAS[a].c }} title={`${AREAS[a].name}: ${n}`} /> : null;
                })}
              </span>
              <span className="hw-mix__s">{s.name}</span>
            </li>
          );
        })}
      </ol>
      <p className="lc-note">The first two semesters are mostly grey: the shared core. The colours take over from Semester 3.</p>
    </figure>
  );
}

const ProjectLink = ({ id, children }) => <a className="hw-link" href={pathFor(id)} onClick={linkTo(pathFor(id))}>{children}</a>;

export default function HalfwayDSEB() {
  return (
    <>
      <Lead>
        On 20 November, Plaksha's Founder's Day, I put my degree on one screen: Data Science, Economics
        &amp; Business, five semesters and a summer in. Doing that meant counting. It came to <Mark>41
        courses</Mark>, eight threads running through them, and a handful of projects that would not exist
        without them. This note is that showcase in words.
      </Lead>

      <H2 n="01">Three ways to answer one question</H2>
      <P>
        DSEB looks at every problem three ways. Data science asks what the data actually says. Economics
        asks why people, firms and markets behave the way they do. Business asks what a firm should decide.
        Of my 41 courses, {count("ds")} are data science and AI, {count("econ")} economics and {count("biz")} business,
        with {count("build")} in engineering and the humanities underneath all three.
      </P>
      <P>
        The courses I find most interesting sit where those circles overlap. Econometrics is data and
        economics at once. Corporate Finance and Personnel Economics &amp; Finance join economics to
        business. Behavioral Data Science and Applied Machine Learning for Business sit in the middle of all three.
      </P>

      <H2 n="02">Start wide, then go deep</H2>
      <P>
        The first two semesters are a core shared across majors: programming, mathematics, physics,
        design, AI and the humanities. The major begins in the third and fourth, with statistics, machine
        learning and microeconomics. The summer added behavioural data science and operations. The fifth
        semester is the applied one: causal inference, finance, firms and deep learning.
      </P>

      <CourseMix />

      <H2 n="03">The threads</H2>
      <P>
        Laid out on a line map, the courses stop looking like a list. Each one feeds another.
        Computational Thinking leads to Coding Café and then Programming &amp; Data Structures. Mathematics
        of Uncertainty feeds Data Science &amp; AI, which feeds Advanced Statistics, which feeds both
        Econometrics and Corporate Finance. Fundamentals of Economics runs through Advanced Micro into
        Personnel Economics &amp; Finance. Machine Learning &amp; Pattern Recognition branches into Deep
        Learning and Applied Machine Learning for Business.
      </P>

      <Pull>The courses stop looking like a list once you draw the lines between them.</Pull>

      <H2 n="04">Where it turned into work</H2>
      <P>
        Alongside classes, every semester runs an Innovation Lab &amp; Grand Challenge studio: one team,
        one real problem, carried from term to term. Ours asks whether a light sensor and machine learning
        can read blood sugar without a needle. The work splits into biology, hardware, and data &amp; ML;
        mine is the data stream. It is the <ProjectLink id={2}>glucose monitoring project</ProjectLink>.
      </P>
      <P>
        At LEO, DSEB's economics lab led by Prof. Prakarsh Singh, I built a dataset linking employee reviews
        to the financials of India's listed companies. That work leans on the same semester's Econometrics,
        Corporate Finance and Personnel Economics, and it became the <ProjectLink id={1}>employee sentiment
        study</ProjectLink> and this blog's series on what 1.72 million reviews say.
      </P>
      <P>
        Three more projects were course projects outright: <ProjectLink id={4}>early exit for looped
        language models</ProjectLink> for Deep Learning, the <ProjectLink id={5}>gender gap in healthcare
        spending</ProjectLink> for Advanced Statistics, and <ProjectLink id={6}>analyst revisions</ProjectLink> for
        Corporate Finance.
      </P>

      <H2 n="05">The whole map</H2>
      <P>
        Every course, with what it covers, what it builds on and which project used it, is on one page.
        You can trace any project back through the courses behind it.
      </P>
      <a className="hw-card" href="/degree" onClick={linkTo("/degree")}>
        <span>The degree, mapped</span>
        <b>41 courses, three disciplines, one line map →</b>
      </a>
    </>
  );
}
