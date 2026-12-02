/* Scroll to a homepage section so its heading lands just below the fixed navbar */
export const NAV_OFFSET = 64;

export function scrollToSection(id, smooth = true) {
  if (id === "home") { window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" }); return; }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
}
