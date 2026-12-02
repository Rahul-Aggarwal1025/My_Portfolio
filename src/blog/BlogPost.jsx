/* ── A single blog post: sticky post bar, contents rail, series stepper, notes drawer ── */
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { postBySlug, sortedPosts, formatDate, issueOf, seriesPosts, relatedPosts, SERIES } from "./posts";
import { useBlogFonts } from "./hooks";
import { Cover } from "./covers";
import NotesDrawer from "./NotesDrawer";
import { pathFor } from "../projectRoutes";
import { navigate } from "../siteNav";
import "../styles/blog.css";

// Which project page each post relates to (optional)
const SENTIMENT = { id: 1, label: "Employee Sentiment & Stock Returns" };
const RELATED_PROJECT = {
  "what-survives-the-funnel": SENTIMENT,
  "indias-safest-job": SENTIMENT,
  "two-indias-of-career-growth": SENTIMENT,
  "stuck-near-the-top": SENTIMENT,
};
// Posts that point to another page of the site instead of a project
const RELATED_PAGE = { "halfway-through-dseb": { href: "/degree", kicker: "The page behind this note", label: "The degree, mapped" } };

const OFFSET = 120; // navbar + post bar + breathing room

/* Headings, reading progress and the section in view */
function useReading(bodyRef, slug) {
  const [toc, setToc] = useState([]);
  const [active, setActive] = useState(-1);
  const [progress, setProgress] = useState(0);

  // Collect headings once the lazily loaded body has rendered
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const read = () => {
      const hs = [...el.querySelectorAll(".bp-h2[data-toc]")].map((h) => ({ id: h.id, t: h.dataset.toc, n: h.dataset.n }));
      setToc((old) => (old.length === hs.length && old.every((o, i) => o.id === hs[i].id) ? old : hs));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [bodyRef, slug]);

  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const art = document.querySelector(".bp-article");
        if (art) {
          const r = art.getBoundingClientRect();
          const total = r.height - window.innerHeight * 0.6;
          setProgress(Math.min(1, Math.max(0, -r.top / Math.max(1, total))));
        }
        let a = -1;
        toc.forEach((h, i) => {
          const node = document.getElementById(h.id);
          if (node && node.getBoundingClientRect().top < OFFSET + 40) a = i;
        });
        setActive(a);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [toc]);

  return { toc, active, progress };
}

const jumpTo = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - OFFSET + 30, behavior: reduce ? "auto" : "smooth" });
};

function CopyLink() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setDone(true); setTimeout(() => setDone(false), 1800); }
    catch { /* clipboard unavailable */ }
  };
  return <button className="bp-copy" onClick={copy}>{done ? "Link copied ✓" : "Copy link"}</button>;
}

export default function BlogPost({ slug, onOpen: openSlug, onAll, onProject }) {
  useBlogFonts();
  const post = postBySlug(slug);
  const bodyRef = useRef(null);
  const [drawer, setDrawer] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  useEffect(() => { document.title = `${post.title} | Rahul Aggarwal`; }, [post]);

  // Every way of leaving for another note closes the menus first
  const onOpen = useCallback((s) => { setDrawer(false); setTocOpen(false); openSlug(s); }, [openSlug]);

  const { toc, active, progress } = useReading(bodyRef, slug);

  const list = sortedPosts();
  const idx = list.findIndex((p) => p.slug === slug);
  const newer = idx > 0 ? list[idx - 1] : null;
  const older = idx < list.length - 1 ? list[idx + 1] : null;
  const related = RELATED_PROJECT[slug];
  const series = post.series ? { ...SERIES[post.series], parts: seriesPosts(post.series) } : null;
  const nextPart = series?.parts.find((p) => p.part === post.part + 1) || null;
  // Next part of the series; after the last part, the best read outside the series
  // The method post behind a series leads into part 1
  const methodOf = Object.keys(SERIES).find((k) => SERIES[k].method === slug);
  const upNext = nextPart
    || (methodOf && seriesPosts(methodOf)[0])
    || relatedPosts(slug, 5).find((p) => !series || p.series !== post.series)
    || relatedPosts(slug, 1)[0];
  const more = relatedPosts(slug, 3).filter((p) => p.slug !== upNext?.slug).slice(0, 2);

  const go = (e, fn) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    fn();
  };

  // Keyboard: "/" opens the notes drawer, "[" and "]" step to newer / older notes
  const onKey = useCallback((e) => {
    const t = e.target;
    if (e.metaKey || e.ctrlKey || e.altKey || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable) return;
    if (e.key === "/") { e.preventDefault(); setDrawer(true); }
    else if (e.key === "[" && newer) onOpen(newer.slug);
    else if (e.key === "]" && older) onOpen(older.slug);
  }, [newer, older, onOpen]);
  useEffect(() => {
    if (drawer) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey, drawer]);

  const section = active >= 0 ? toc[active] : null;

  return (
    <div className="blog blog--post" style={{ "--accent": post.accent }}>
      {/* ── Sticky post bar ── */}
      <div className="pb" role="navigation" aria-label="Post navigation">
        <div className="pb__in">
          <a className="pb__back" href="/blog" onClick={(e) => go(e, onAll)}><span aria-hidden="true">←</span><span className="pb__lbl">All notes</span></a>
          <button className={`pb__where ${tocOpen ? "is-open" : ""}`} onClick={() => setTocOpen((o) => !o)} aria-expanded={tocOpen} aria-controls="pb-toc" disabled={!toc.length}>
            <span className="pb__no">No. {issueOf(slug)}</span>
            <span className="pb__sec">{section ? <><em>{section.n}</em>{section.t}</> : post.title}</span>
            {toc.length > 0 && <span className="pb__caret" aria-hidden="true">▾</span>}
          </button>
          <div className="pb__step">
            <button onClick={() => newer && onOpen(newer.slug)} disabled={!newer} aria-label={newer ? `Newer note: ${newer.title}` : "No newer note"} title={newer ? `Newer: ${newer.title}  [` : ""}>←</button>
            <button onClick={() => older && onOpen(older.slug)} disabled={!older} aria-label={older ? `Older note: ${older.title}` : "No older note"} title={older ? `Older: ${older.title}  ]` : ""}>→</button>
          </div>
          <button className="pb__all" onClick={() => setDrawer(true)} aria-haspopup="dialog">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h9" /></svg>
            <span className="pb__lbl">Notes</span><kbd>/</kbd>
          </button>
        </div>
        <div className="pb__progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        {tocOpen && toc.length > 0 && (
          <ol className="pb__toc" id="pb-toc">
            {toc.map((h, i) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className={i === active ? "on" : ""} onClick={(e) => { e.preventDefault(); setTocOpen(false); jumpTo(h.id); }}>
                  <em>{h.n}</em>{h.t}
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="bp-layout">
        {/* ── Contents rail (wide screens) ── */}
        <aside className="bp-rail" aria-label="On this page">
          <div className="bp-rail__in">
            <b className="bp-rail__h">On this page</b>
            <ol className="bp-rail__toc">
              {toc.map((h, i) => (
                <li key={h.id} className={i === active ? "on" : i < active ? "done" : ""}>
                  <a href={`#${h.id}`} onClick={(e) => { e.preventDefault(); jumpTo(h.id); }}><em>{h.n}</em><span>{h.t}</span></a>
                </li>
              ))}
            </ol>
            <div className="bp-rail__meter" aria-hidden="true"><span style={{ height: `${progress * 100}%` }} /></div>
            <span className="bp-rail__left">{Math.max(0, Math.ceil(post.readMins * (1 - progress)))} min left</span>
            {series && (
              <div className="bp-rail__series">
                <b>{series.title}</b>
                {series.parts.map((p) => (
                  <a key={p.slug} href={`/blog/${p.slug}`} className={p.slug === slug ? "on" : ""} onClick={(e) => go(e, () => onOpen(p.slug))} style={{ "--accent": p.accent }}>
                    <em>{p.part}</em>{p.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        </aside>

        <article className="bp-article">
          <header className="bp-head">
            <div className="bp-kicker">
              <span className="bp-kicker__topic">{post.topic}</span>
              {series && <span>Part {post.part} of {series.parts.length} · {series.title}</span>}
            </div>
            <h1 className="bp-title">{post.title}</h1>
            <p className="bp-subtitle">{post.subtitle}</p>
            <div className="bp-byline">
              <span className="bp-avatar" aria-hidden="true">R</span>
              <span><b>Rahul Aggarwal</b><i>{formatDate(post.date)} · {post.readMins} min read · No. {issueOf(slug)}</i></span>
              <CopyLink />
            </div>
            <div className="bp-tags">{post.tags.map((t) => <span key={t}>{t}</span>)}</div>
          </header>

          {series && (
            <nav className="bp-series" aria-label="Series parts">
              {series.parts.map((p) => (
                <a key={p.slug} href={`/blog/${p.slug}`} className={p.slug === slug ? "on" : p.part < post.part ? "done" : ""}
                  aria-current={p.slug === slug ? "page" : undefined} onClick={(e) => go(e, () => onOpen(p.slug))} style={{ "--accent": p.accent }}>
                  <span className="bp-series__dot">{p.part}</span>
                  <span className="bp-series__t">{p.title}</span>
                </a>
              ))}
            </nav>
          )}

          <div className="bp-body" ref={bodyRef}>
            <Suspense fallback={<p className="bp-loading">Loading…</p>}>
              <post.Body />
            </Suspense>
          </div>

          <footer className="bp-end">
            <div className="bp-end__fin" aria-hidden="true">✦ ✦ ✦</div>

            {upNext && (
              <a className="bp-next" href={`/blog/${upNext.slug}`} onClick={(e) => go(e, () => onOpen(upNext.slug))} style={{ "--accent": upNext.accent }}>
                <div className="bp-next__txt">
                  <span className="bp-next__k">{nextPart ? `Up next · Part ${nextPart.part} of ${series.parts.length}` : "Up next"}</span>
                  <b>{upNext.title}</b>
                  <i>{upNext.subtitle}</i>
                  <span className="bp-next__go">Read it · {upNext.readMins} min <span aria-hidden="true">→</span></span>
                </div>
                <div className="bp-next__cov" aria-hidden="true"><Cover slug={upNext.slug} /></div>
              </a>
            )}

            {more.length > 0 && (
              <div className="bp-more">
                <h3>Keep reading</h3>
                <div className="bp-more__grid">
                  {more.map((p) => (
                    <a key={p.slug} href={`/blog/${p.slug}`} onClick={(e) => go(e, () => onOpen(p.slug))} style={{ "--accent": p.accent }}>
                      <b className="bp-more__stat">{p.stat.v}</b>
                      <span className="bp-more__t">{p.title}</span>
                      <i>{p.topic} · {p.readMins} min</i>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {RELATED_PAGE[slug] && (
              <a className="bp-end__project" href={RELATED_PAGE[slug].href} onClick={(e) => go(e, () => navigate(RELATED_PAGE[slug].href))}>
                <span>{RELATED_PAGE[slug].kicker}</span>
                <b>{RELATED_PAGE[slug].label} →</b>
              </a>
            )}
            {related && (
              <a className="bp-end__project" href={pathFor(related.id)} onClick={(e) => go(e, () => onProject(related.id))}>
                <span>The project behind this note</span>
                <b>{related.label} →</b>
              </a>
            )}
            <nav className="bp-end__nav" aria-label="Newer and older notes">
              {newer ? (
                <a href={`/blog/${newer.slug}`} onClick={(e) => go(e, () => onOpen(newer.slug))}><span>← Newer</span><b>{newer.title}</b></a>
              ) : <span />}
              {older ? (
                <a className="is-right" href={`/blog/${older.slug}`} onClick={(e) => go(e, () => onOpen(older.slug))}><span>Older →</span><b>{older.title}</b></a>
              ) : (
                <a className="is-right" href="/blog" onClick={(e) => go(e, onAll)}><span>Back to</span><b>All notes →</b></a>
              )}
            </nav>
            <p className="bp-keys">Tip: press <kbd>/</kbd> to jump to any note, <kbd>[</kbd> <kbd>]</kbd> for newer and older.</p>
          </footer>
        </article>
      </div>

      <NotesDrawer open={drawer} current={slug} onClose={() => setDrawer(false)} onOpen={onOpen} onAll={onAll} />
    </div>
  );
}
