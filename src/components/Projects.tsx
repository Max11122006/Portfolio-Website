import Link from "next/link";
import LoopVideo from "./LoopVideo";
import ProjectCard from "./ProjectCard";
import StatusTag from "./StatusTag";
import { selectedProjects } from "@/data/projects";

export default function Projects() {
  const [lead, ...rest] = selectedProjects;

  return (
    <section id="projects" className="px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-9">
          <h2 className="portfolio-heading">Projects</h2>
          <Link href="/personal-projects" className="portfolio-link">
            All projects <span aria-hidden="true">→</span>
          </Link>
        </div>

        <article className="rise mb-6 grid overflow-hidden rounded-xl border border-border bg-surface lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="flex items-center border-b border-border bg-[#f3f5fa] lg:border-b-0 lg:border-r">
            {lead.video && <LoopVideo video={lead.video} className="w-full" />}
          </div>
          <div className="flex flex-col p-6 sm:p-8">
            {lead.status && <StatusTag status={lead.status} className="mb-4 self-start" />}
            <h3 className="text-3xl font-semibold tracking-tight">{lead.title}</h3>
            <p className="mt-3 text-pretty text-lg leading-relaxed text-muted">{lead.hook}</p>
            <p className="mt-3 text-pretty leading-relaxed text-muted">
              I founded it in September 2026 and built it end to end: the rules engine, the supplier forms and the site.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-6">
              <Link href={`/projects/${lead.slug}`} className="portfolio-button portfolio-button-primary">
                Read about Packsync
              </Link>
              <a href={lead.links.website} className="portfolio-button">
                packsync.co.uk <span aria-hidden="true" className="ml-1.5">↗</span>
              </a>
            </div>
          </div>
        </article>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {rest.map((project) => (
            <div key={project.slug} className="rise">
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
