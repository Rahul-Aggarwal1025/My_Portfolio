import { useEffect, useRef, useState } from "react";

// Serif reading font, loaded only when a blog page opens
export function useBlogFonts() {
  useEffect(() => {
    if (document.getElementById("blog-fonts")) return;
    const l = document.createElement("link");
    l.id = "blog-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap";
    document.head.appendChild(l);
  }, []);
}

export function useInViewOnce(threshold = 0.3) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
}

