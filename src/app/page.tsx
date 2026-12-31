import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import TestBench from "@/components/TestBench";
import Experience from "@/components/Experience";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { allProjects } from "@/data/projects";

// Only what the bench shows, so the rest of the copy isn't sent to the browser twice.
const demoProjects = allProjects
  .filter((project) => project.demo)
  .map(({ slug, title, category, hook, image, demo }) => ({ slug, title, category, hook, image, demo }));

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Projects />
        <TestBench projects={demoProjects} />
        <Experience />
        <Skills />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
