import { useState, useRef, useEffect, useEffectEvent, lazy, Suspense } from 'react'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import CreativeBridge from './components/CreativeBridge'
import Footer from './components/Footer'
import Contact from './components/Contact'
import DegreeStrip from './components/DegreeStrip'
import Navbar from './components/Navbar'
import { ProjectPage } from './components/ProjectPage'
import { idFromPath, pathFor, setTitle } from './projectRoutes'
import { blogRouteFromPath } from './blog/posts'
import { scrollToSection } from './siteNav'

// Blog pages are loaded on demand so the homepage stays light
const BlogIndex = lazy(() => import('./blog/BlogIndex'))
const BlogPost = lazy(() => import('./blog/BlogPost'))
const DegreePage = lazy(() => import('./components/DegreePage'))

// The URL decides what is shown, so every page has its own shareable link
function routeFromPath(rawPath) {
  const pathname = rawPath.split("#")[0];
  if (pathname.replace(/\/+$/, "") === "/degree") return { view: "degree" };
  const pid = idFromPath(pathname);
  if (pid !== null) return { view: "project", id: pid };
  const blog = blogRouteFromPath(pathname);
  if (blog) return blog;
  return { view: "home" };
}

const PageFallback = () => (
  <div style={{ minHeight: "100vh", background: "#FAF6EE", display: "grid", placeItems: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "rgba(29,34,46,.5)" }}>LOADING…</div>
);

function App() {
  const [route, setRoute] = useState(() => routeFromPath(window.location.pathname));
  const savedScrollY = useRef(null);
  const pendingSection = useRef(window.location.hash ? window.location.hash.slice(1) : null);

  // Restore the homepage scroll position, or land on the projects section
  const showHome = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (savedScrollY.current != null) window.scrollTo(0, savedScrollY.current);
      else document.getElementById("projects")?.scrollIntoView();
    }));
  };

  useEffect(() => {
    if (route.view === "project") setTitle(route.id);
    else if (route.view === "home") setTitle(null);
    // blog pages set their own titles
  }, [route]);

  // After arriving on the homepage from another page, jump to the requested section
  useEffect(() => {
    if (route.view !== "home" || !pendingSection.current) return;
    const id = pendingSection.current;
    pendingSection.current = null;
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(id, false)));
  }, [route]);

  useEffect(() => {
    const onPop = () => {
      const r = routeFromPath(window.location.pathname);
      setRoute(r);
      if (r.view === "home") showHome(); else window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Go to another page of the site
  const goTo = (path) => {
    if (route.view === "home") savedScrollY.current = window.scrollY;
    window.history.pushState({ fromHome: route.view === "home" }, "", path);
    setRoute(routeFromPath(path));
    window.scrollTo(0, 0);
  };

  // Navbar / footer clicks: "#section" scrolls on the homepage, "/path" opens a page
  const handleNavigate = (href) => {
    if (href.startsWith("#")) {
      const id = href.slice(1);
      if (route.view === "home") { scrollToSection(id); return; }
      pendingSection.current = id;
      savedScrollY.current = null;
      window.history.pushState({}, "", "/");
      setRoute({ view: "home" });
      if (id === "home") window.scrollTo(0, 0);
      return;
    }
    if (href === window.location.pathname) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    goTo(href);
  };

  const handleProjectOpen = (id) => goTo(pathFor(id));

  // Links inside pages (skills, project footers, the degree page) ask for a page this way
  const onSiteNavigate = useEffectEvent((path) => {
    if (path.startsWith("#")) handleNavigate(path); else goTo(path);
  });
  useEffect(() => {
    const on = (e) => onSiteNavigate(e.detail);
    window.addEventListener("site:navigate", on);
    return () => window.removeEventListener("site:navigate", on);
  }, []);

  const handleBack = () => {
    // Opened from the homepage: a real browser "back", so history stays tidy
    if (window.history.state?.fromHome) { window.history.back(); return; }
    // Opened directly from a shared link: go to the homepage's projects section
    window.history.pushState({}, "", "/");
    setRoute({ view: "home" });
    showHome();
  };

  // When a project is open, show only its detail page (no navbar/hero)
  if (route.view === "project") {
    return (
      <main>
        <ProjectPage projectId={route.id} onBack={handleBack} />
      </main>
    );
  }

  if (route.view === "degree") {
    return (
      <>
        <Navbar onNavigate={handleNavigate} />
        <main>
          <Suspense fallback={<PageFallback />}>
            <DegreePage />
          </Suspense>
        </main>
        <Footer onNavigate={handleNavigate} />
      </>
    );
  }

  if (route.view === "blog" || route.view === "post") {
    return (
      <>
        <Navbar onNavigate={handleNavigate} current="/blog" />
        <main>
          <Suspense fallback={<PageFallback />}>
            {route.view === "blog"
              ? <BlogIndex onOpen={(slug) => goTo(`/blog/${slug}`)} />
              : <BlogPost slug={route.slug} onOpen={(slug) => goTo(`/blog/${slug}`)} onAll={() => goTo("/blog")} onProject={handleProjectOpen} />}
          </Suspense>
        </main>
        <Footer onNavigate={handleNavigate} />
      </>
    );
  }

  return (
    <>
      <Navbar onNavigate={handleNavigate} />
      <main>
        <Hero />
        <Skills />
        <DegreeStrip />
        <Projects onProjectOpen={handleProjectOpen} />
        <Experience onProjectOpen={handleProjectOpen} />
        <CreativeBridge />
        <Contact />
      </main>
      <Footer onNavigate={handleNavigate} />
    </>
  )
}

export default App
