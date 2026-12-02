/* Scroll to a homepage section so its heading lands just below the fixed navbar */
export const NAV_OFFSET = 64;

export function scrollToSection(id, smooth = true) {
  if (id === "home") { window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" }); return; }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
}

/* Open another page of the site from anywhere (App listens for this) */
export function navigate(path) {
  window.dispatchEvent(new CustomEvent("site:navigate", { detail: path }));
}

// onClick handler for <a href={path}>: keeps ctrl/cmd-click opening a new tab
export const linkTo = (path) => (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
  e.preventDefault();
  navigate(path);
};
