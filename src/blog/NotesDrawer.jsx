/* Slide-in list of every note, searchable, usable from the keyboard */
import { useEffect, useMemo, useRef, useState } from "react";
import { sortedPosts, formatDate, issueOf } from "./posts";

export default function NotesDrawer({ open, current, onClose, onOpen, onAll }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return sortedPosts().filter((p) => {
      const hay = [p.title, p.subtitle, p.topic, ...p.tags].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q]);

  // Fresh search each time the drawer opens, with the current note selected
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setQ(""); setSel(Math.max(0, sortedPosts().findIndex((p) => p.slug === current))); }
  }

  // Focus the search and lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { clearTimeout(t); html.style.overflow = was; prev?.focus?.(); };
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const onKey = (e) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter" && list[sel]) { e.preventDefault(); go(list[sel].slug); }
  };

  const go = (slug) => { onClose(); if (slug !== current) onOpen(slug); };
  const click = (e, fn) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    fn();
  };

  return (
    <div className={`nd ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <div className="nd__scrim" onClick={onClose} />
      <div className="nd__panel" role="dialog" aria-modal="true" aria-label="All notes" onKeyDown={onKey}>
        <div className="nd__head">
          <b>All notes</b>
          <button className="nd__x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <label className="bx-search nd__search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
          <input ref={inputRef} type="search" value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} placeholder="Jump to a note…" aria-label="Filter notes" />
        </label>
        <ol className="nd__list" ref={listRef}>
          {list.map((p, i) => (
            <li key={p.slug} style={{ "--accent": p.accent }}>
              <a href={`/blog/${p.slug}`} data-i={i}
                className={`${i === sel ? "is-sel" : ""} ${p.slug === current ? "is-cur" : ""}`}
                onMouseEnter={() => setSel(i)} onClick={(e) => click(e, () => go(p.slug))}>
                <span className="nd__no">{issueOf(p.slug)}</span>
                <span className="nd__main">
                  <b>{p.title}</b>
                  <i>{p.slug === current ? "You're reading this" : `${p.topic}${p.series ? ` · Part ${p.part}` : ""} · ${formatDate(p.date)} · ${p.readMins} min`}</i>
                </span>
                <span className="nd__stat">{p.stat.v}</span>
              </a>
            </li>
          ))}
          {list.length === 0 && <li className="nd__none">No note matches “{q}”.</li>}
        </ol>
        <div className="nd__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close</span>
          <a href="/blog" onClick={(e) => click(e, () => { onClose(); onAll(); })}>Blog home →</a>
        </div>
      </div>
    </div>
  );
}
