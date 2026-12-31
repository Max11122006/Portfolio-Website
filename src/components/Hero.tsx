import DeparturesBoard from "./board/DeparturesBoard";
import { CV } from "@/lib/links";

export default function Hero() {
  return (
    <section className="relative isolate border-b border-border px-5 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
      <div aria-hidden="true" className="schematic-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto max-w-6xl">
        <h1 className="sr-only">Maksymilian Dubowski, aerospace engineering student and founder of Packsync</h1>
        <DeparturesBoard />
        <div className="mt-8 grid items-end gap-6 sm:mt-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12">
          <p className="max-w-2xl text-pretty text-xl leading-snug sm:text-2xl">
            I’m Max. I study aerospace engineering at Heriot-Watt in Edinburgh and run Packsync, a software company I
            founded. I like working out how things behave, then building something that proves it.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#demos" className="portfolio-button portfolio-button-primary">
              Try the demos
            </a>
            <a href={CV.href} download={CV.downloadName} className="portfolio-button">
              Download CV
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
