import { useState, useRef } from 'react'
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

function App() {
  const [activeProject, setActiveProject] = useState(null);
  const savedScrollY = useRef(0);

  const handleProjectOpen = (id) => {
    // Save current scroll position before navigating away
    savedScrollY.current = window.scrollY;
    setActiveProject(id);
    window.scrollTo(0, 0); // go to top of project page
  };

  const handleBack = () => {
    setActiveProject(null);
    // Restore scroll position on next paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo(0, savedScrollY.current);
      });
    });
  };

  // When a project is open, show only its detail page (no navbar/hero)
  if (activeProject !== null) {
    return (
      <>
        <PageDecorator />
        <ProjectPage
          projectId={activeProject}
          onBack={handleBack}
        />
      </>
    );
  }

  return (
    <>
      <PageDecorator />
      <Navbar />
      <Hero />
      <Skills />
      <Projects onProjectOpen={handleProjectOpen} />
      <Experience onProjectOpen={handleProjectOpen} />
      <CreativeBridge />
      <Contact />
      <Footer />
    </>
  )
}


export default App
