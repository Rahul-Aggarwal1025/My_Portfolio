/* Shared helpers for the interactive project pages */
import { useEffect, useState } from "react";

export const M = "−";
export const sgn = (v, d = 2) => (v >= 0 ? "+" : M) + Math.abs(v).toFixed(d);
export const fx = (v, d = 2) => (v < 0 ? M : "") + Math.abs(v).toFixed(d);
export const fmtInt = n => n.toLocaleString("en-US");
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(",")})`; };

export function useCompact(q = "(max-width: 700px)") {
  const [c, setC] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q), f = () => setC(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, [q]);
  return c;
}

