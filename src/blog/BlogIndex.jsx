/* ── Blog index: every note gets an equal card; series, search, filters and an index view ── */
import { useEffect, useMemo, useRef, useState } from "react";
import { sortedPosts, formatDate, issueOf, TOPICS, SERIES, seriesPosts, postBySlug } from "./posts";
import { useBlogFonts } from "./hooks";
import { Cover } from "./covers";
import "../styles/blog.css";

const STORE = "blog-index-state";
const loadState = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; } };
const saveState = (s) => { try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch { /* storage unavailable */ } };

const SORTS = [["new", "Newest"], ["old", "Oldest"], ["quick", "Quickest read"]];

function matches(p, q) {
  if (!q) return true;
  const hay = [p.title, p.subtitle, p.excerpt, p.topic, ...p.tags, p.stat?.l].join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

export default function BlogIndex({ onOpen }) {
  useBlogFonts();
  useEffect(() => { document.title = "Blog | Rahul Aggarwal"; }, []);

  const [init] = useState(loadState);
  const [q, setQ] = useState(init.q || "");
  const [topic, setTopic] = useState(init.topic || "All");
  const [sort, setSort] = useState(init.sort || "new");
  const [view, setView] = useState(init.view || "cards");
  const searchRef = useRef(null);

  useEffect(() => { saveState({ q, topic, sort, view }); }, [q, topic, sort, view]);

  // "/" jumps to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
      const t = e.target;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const all = useMemo(() => sortedPosts(), []);
  const newest = all[0];
  const totalMins = all.reduce((s, p) => s + p.readMins, 0);
  const counts = useMemo(() => Object.fromEntries(TOPICS.map((t) => [t, all.filter((p) => p.topic === t).length])), [all]);

  const shown = useMemo(() => {
    let list = all.filter((p) => (topic === "All" || p.topic === topic) && matches(p, q));
    if (sort === "old") list = [...list].reverse();
    if (sort === "quick") list = [...list].sort((a, b) => a.readMins - b.readMins);
    return list;
  }, [all, topic, q, sort]);

  const filtering = q.trim() !== "" || topic !== "All";

  const open = (e, slug) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    onOpen(slug);
  };

  const reset = () => { setQ(""); setTopic("All"); };

  return (
    <div className="blog bx">
      {/* ── Masthead ── */}
      <header className="bx-mast">
        <div className="bx-mast__rule">
          <span><i className="bx-mast__dot" />Personal blog</span>
          <span className="bx-mast__mid">data · research · work in India</span>
          <span>Issue {issueOf(newest.slug)} · {formatDate(newest.date)}</span>
        </div>

        <div className="bx-mast__grid">
          <div className="bx-mast__main">
            <h1 className="bx-title">
              Notes from the{" "}
              <em>
                messy middle
                <svg className="bx-title__scribble" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 22 C 70 8, 130 30, 200 17 S 330 6, 396 19" pathLength="1" />
                  <path d="M18 29 C 110 21, 220 31, 380 24" pathLength="1" />
                </svg>
              </em>
              <span className="bx-title__stop">.</span>
            </h1>
            <p className="bx-mast__sub">
              Essays built on data I collected myself: what it says, what it can't, and the parts of a
              project that never make it into the paper.
            </p>
          </div>

          <aside className="bx-ledger" aria-label="Blog at a glance">
            <div className="bx-ledger__nums">
              <div><b>{all.length}</b><span>notes</span></div>
              <div><b>{totalMins}</b><span>min of reading</span></div>
              <div><b>{Object.keys(SERIES).length}</b><span>series</span></div>
            </div>
            <a className="bx-ledger__latest" href={`/blog/${newest.slug}`} onClick={(e) => open(e, newest.slug)} style={{ "--accent": newest.accent }}>
              <i>Latest</i>
              <b>{newest.title}</b>
              <span aria-hidden="true">→</span>
            </a>
          </aside>
        </div>
      </header>

      {/* ── Series ── */}
      {!filtering && Object.entries(SERIES).map(([key, s]) => {
        const parts = seriesPosts(key);
        const method = s.method && postBySlug(s.method);
        return (
          <section key={key} className="bx-series" aria-label={`Series: ${s.title}`}>
            <span className="bx-series__tab">Series · {parts.length} parts</span>
            <div className="bx-series__head">
              <h2>{s.title}</h2>
              <p>{s.blurb}</p>
              {method && (
                <a className="bx-series__method" href={`/blog/${method.slug}`} onClick={(e) => open(e, method.slug)}>
                  How the data was built: <b>{method.title}</b> →
                </a>
              )}
            </div>
            <ol className="bx-series__parts">
              {parts.map((p, i) => (
                <li key={p.slug} style={{ "--accent": p.accent, "--d": `${i * 110}ms` }}>
                  <a href={`/blog/${p.slug}`} onClick={(e) => open(e, p.slug)}>
                    <span className="bx-series__no">Part {p.part}</span>
                    <b className="bx-series__stat">{p.stat.v}</b>
                    <span className="bx-series__title">{p.title}</span>
                    <span className="bx-series__mins">{p.readMins} min →</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      {/* ── Controls ── */}
      <div className="bx-bar" role="search">
        <label className="bx-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
          <input ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, topics, companies…" aria-label="Search notes" />
          {q ? <button className="bx-search__x" onClick={() => setQ("")} aria-label="Clear search">×</button> : <kbd aria-hidden="true">/</kbd>}
        </label>
        <div className="bx-chips" role="tablist" aria-label="Filter by topic">
          {["All", ...TOPICS].map((t) => (
            <button key={t} role="tab" aria-selected={topic === t} className={topic === t ? "on" : ""} onClick={() => setTopic(t)}>
              {t}<i>{t === "All" ? all.length : counts[t]}</i>
            </button>
          ))}
        </div>
        <div className="bx-tools">
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort notes">
            {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <div className="lc-seg bx-view" role="group" aria-label="Layout">
            <button className={view === "cards" ? "on" : ""} aria-pressed={view === "cards"} onClick={() => setView("cards")} title="Cards">
              <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="7" height="7" rx="1.5" /><rect x="11" y="2" width="7" height="7" rx="1.5" /><rect x="2" y="11" width="7" height="7" rx="1.5" /><rect x="11" y="11" width="7" height="7" rx="1.5" /></svg>
              <span className="sr">Cards</span>
            </button>
            <button className={view === "index" ? "on" : ""} aria-pressed={view === "index"} onClick={() => setView("index")} title="Index">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4h16M2 10h16M2 16h16" /></svg>
              <span className="sr">Index</span>
            </button>
          </div>
        </div>
      </div>

      <p className="bx-count" aria-live="polite">
        {filtering ? <>Showing <b>{shown.length}</b> of {all.length} notes{topic !== "All" && <> in <b>{topic}</b></>}{q.trim() && <> matching “<b>{q.trim()}</b>”</>} · <button onClick={reset}>clear</button></> : <>All <b>{all.length}</b> notes, {SORTS.find(([k]) => k === sort)[1].toLowerCase()} first</>}
      </p>

      {/* ── Notes ── */}
      {shown.length === 0 ? (
        <div className="archive__empty bx-empty">
          <span className="archive__pen" aria-hidden="true">✎</span>
          <span>Nothing here yet for that. <button onClick={reset}>Show every note</button></span>
        </div>
      ) : view === "cards" ? (
        <ol className="bx-grid" key={`${topic}-${sort}-${q}`}>
          {shown.map((p, i) => (
            <li key={p.slug} style={{ "--accent": p.accent, "--d": `${Math.min(i, 8) * 70}ms` }}>
              <a className="bx-card" href={`/blog/${p.slug}`} onClick={(e) => open(e, p.slug)}>
                <div className="bx-card__cover" aria-hidden="true">
                  <Cover slug={p.slug} />
                  <span className="bx-card__stat"><b>{p.stat.v}</b><i>{p.stat.l}</i></span>
                </div>
                <div className="bx-card__body">
                  <div className="bx-card__meta">
                    <span className="bx-card__no">No. {issueOf(p.slug)}</span>
                    {p === newest && <span className="bx-card__new">New</span>}
                    <span className="bx-card__date">{formatDate(p.date)} · {p.readMins} min</span>
                  </div>
                  <h3 className="bx-card__title">{p.title}</h3>
                  <p className="bx-card__ex">{p.excerpt}</p>
                  <div className="bx-card__foot">
                    <span className="bx-card__topic">{p.topic}</span>
                    {p.series && <span className="bx-card__part">Part {p.part} of {seriesPosts(p.series).length}</span>}
                    <span className="bx-card__go" aria-hidden="true">→</span>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="bx-index" key={`i-${topic}-${sort}-${q}`}>
          {shown.map((p, i) => (
            <li key={p.slug} style={{ "--accent": p.accent, "--d": `${Math.min(i, 8) * 50}ms` }}>
              <a href={`/blog/${p.slug}`} onClick={(e) => open(e, p.slug)}>
                <span className="bx-index__no">{issueOf(p.slug)}</span>
                <span className="bx-index__main">
                  <b>{p.title}</b>
                  <i>{p.subtitle}</i>
                </span>
                <span className="bx-index__stat"><b>{p.stat.v}</b></span>
                <span className="bx-index__topic">{p.topic}{p.series ? ` · Part ${p.part}` : ""}</span>
                <span className="bx-index__date">{formatDate(p.date)}<br />{p.readMins} min</span>
                <span className="archive__arrow" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
