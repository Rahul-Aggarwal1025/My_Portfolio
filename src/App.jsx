import { useState, useRef, useEffect } from 'react'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import CreativeBridge from './components/CreativeBridge'
import Footer from './components/Footer'
import Contact from './components/Contact'
import Navbar from './components/Navbar'
import { ProjectPage } from './components/ProjectPage'
import PageDecorator from './components/PageDecorator'
import { idFromPath, pathFor, setTitle } from './projectRoutes'

function App() {
  // The URL decides what is shown, so every project has its own shareable link
  const [activeProject, setActiveProject] = useState(() => idFromPath(window.location.pathname));
  const savedScrollY = useRef(null);

  // Restore the homepage scroll position, or land on the projects section
  const showHome = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (savedScrollY.current != null) window.scrollTo(0, savedScrollY.current);
      else document.getElementById("projects")?.scrollIntoView();
    }));
  };

  useEffect(() => {
    setTitle(activeProject);
  }, [activeProject]);

  useEffect(() => {
    const onPop = () => {
      const id = idFromPath(window.location.pathname);
      setActiveProject(id);
      if (id === null) showHome(); else window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const handleProjectOpen = (id) => {
    savedScrollY.current = window.scrollY;
    window.history.pushState({ fromHome: true }, "", pathFor(id));
    setActiveProject(id);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    // Opened from the homepage: a real browser "back", so history stays tidy
    if (window.history.state?.fromHome) { window.history.back(); return; }
    // Opened directly from a shared link: go to the homepage's projects section
    window.history.pushState({}, "", "/");
    setActiveProject(null);
    showHome();
  };

  // When a project is open, show only its detail page (no navbar/hero)
  if (activeProject !== null) {
    return (
      <>
        <PageDecorator />
        <main>
          <ProjectPage
            projectId={activeProject}
            onBack={handleBack}
          />
        </main>
      </>
    );
  }

  return (
    <>
      <PageDecorator />
      <Navbar />
      <main>
        <Hero />
        <Skills />
        <Projects onProjectOpen={handleProjectOpen} />
        <Experience onProjectOpen={handleProjectOpen} />
        <CreativeBridge />
        <Contact />
      </main>
      <Footer />
    </>
  )
}


export default App
