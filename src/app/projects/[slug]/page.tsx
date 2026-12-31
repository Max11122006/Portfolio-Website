import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { allProjects } from "@/data/projects";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LoopVideo from "@/components/LoopVideo";
import ProjectDetails from "@/components/ProjectDetails";
import StatusTag from "@/components/StatusTag";
import Demo from "@/components/demos/Demo";

const story = [
  { key: "problem", label: "The problem" },
  { key: "approach", label: "What I did" },
  { key: "outcome", label: "How it turned out" },
] as const;

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return allProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = allProjects.find((item) => item.slug === slug);
  if (!project) return {};

  const title = `${project.title} | Max Dubowski`;
  const url = `/projects/${slug}`;
  return {
    title,
    description: project.hook,
    alternates: { canonical: url },
    openGraph: { title, description: project.hook, url, images: [project.image] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = allProjects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();
  const project = allProjects[index];
  const previous = allProjects[(index - 1 + allProjects.length) % allProjects.length];
  const next = allProjects[(index + 1) % allProjects.length];

  const links = [
    { label: `Visit ${project.title}`, href: project.links.website },
    { label: "Open the live version", href: project.links.demo },
    { label: "View on GitHub", href: project.links.repo },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
  const hasGallery = Boolean(project.gallery?.length || project.clips?.length);

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="relative isolate">
        <div aria-hidden="true" className="schematic-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
        <article className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
          <Link href="/personal-projects" className="portfolio-link">
            <span aria-hidden="true">←</span> All projects
          </Link>
          <header className="mt-7 sm:mt-9">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
              {project.status && project.status.label !== "Try the demo" && <StatusTag status={project.status} />}
              <p>
                {project.category}
                {project.date && ` · ${project.date}`}
              </p>
            </div>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{project.title}</h1>
            {project.hook && (
              <p className="mt-4 max-w-3xl text-pretty text-xl leading-relaxed text-muted">{project.hook}</p>
            )}
            {(links.length > 0 || project.demo) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.demo && (
                  <a href="#demo" className="portfolio-button portfolio-button-primary">
                    Try the demo
                  </a>
                )}
                {links.map(({ label, href }, i) => (
                  <a
                    key={label}
                    href={href}
                    className={`portfolio-button ${i === 0 && !project.demo ? "portfolio-button-primary" : ""}`}
                  >
                    {label}{" "}
                    <span aria-hidden="true" className="ml-1.5">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            )}
          </header>

          {project.video ? (
            <figure className="mt-9">
              <LoopVideo video={project.video} className="overflow-hidden rounded-xl border border-border bg-surface-alt" />
              {project.video.caption && <figcaption className="mt-2.5 text-sm text-muted">{project.video.caption}</figcaption>}
            </figure>
          ) : (
            project.heroImage && (
              <Image
                src={project.heroImage.src}
                alt={project.imageAlt}
                width={project.heroImage.width}
                height={project.heroImage.height}
                sizes="(min-width: 1024px) 976px, 95vw"
                className="mt-9 h-auto w-full rounded-xl border border-border bg-surface-alt"
                preload
              />
            )
          )}

          <div className="mt-11 grid gap-x-14 gap-y-10 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="max-w-2xl space-y-9">
              {story.map(
                ({ key, label }) =>
                  project[key] && (
                    <section key={key}>
                      <h2 className="text-2xl font-semibold tracking-tight">{label}</h2>
                      {project[key].split("\n\n").map((paragraph) => (
                        <p key={paragraph} className="mt-3 text-pretty text-lg leading-relaxed text-muted">
                          {paragraph}
                        </p>
                      ))}
                    </section>
                  )
              )}
            </div>
            <aside aria-label="At a glance" className="lg:pt-1.5">
              {project.facts && (
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-1">
                  {project.facts.map(({ label, value }) => (
                    <div key={label} className="border-t-2 border-copper pt-3">
                      <dt className="text-sm text-muted">{label}</dt>
                      <dd className="mt-0.5 font-semibold leading-snug">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <ul aria-label="Tools and techniques" className={`flex flex-wrap gap-1.5 ${project.facts ? "mt-6" : ""}`}>
                {project.tags.map((tag) => (
                  <li key={tag} className="rounded border border-border bg-surface px-2 py-1 font-mono text-xs text-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          {hasGallery && (
            <section aria-label="Pictures and clips" className="mt-14 sm:mt-16">
              <div className="flex flex-wrap items-start gap-x-6 gap-y-8">
                {project.clips?.map((clip) => (
                  <figure key={clip.src} className="w-full max-w-[270px]">
                    <LoopVideo video={clip} className="overflow-hidden rounded-xl border border-border bg-surface-alt" />
                    {clip.caption && <figcaption className="mt-2.5 text-sm leading-relaxed text-muted">{clip.caption}</figcaption>}
                  </figure>
                ))}
                {project.gallery?.map(({ src, alt, caption, width, height }) => (
                  <figure key={src} className={`w-full ${height > width ? "max-w-[270px]" : "max-w-[650px]"}`}>
                    <Image
                      src={src}
                      alt={alt}
                      width={width}
                      height={height}
                      sizes={height > width ? "270px" : "(min-width: 720px) 650px, 94vw"}
                      className="h-auto w-full rounded-xl border border-border bg-surface-alt"
                    />
                    <figcaption className="mt-2.5 text-sm leading-relaxed text-muted">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {project.demo && (
            <section id="demo" className="mt-14 sm:mt-16">
              <h2 className="mb-5 text-2xl font-semibold tracking-tight">Try it</h2>
              <Demo id={project.demo} />
            </section>
          )}

          {project.sections && project.sections.length > 0 && (
            <div className="mt-14 sm:mt-16">
              <ProjectDetails sections={project.sections} />
            </div>
          )}

          <nav aria-label="More projects" className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
            {[
              { project: previous, label: "Previous project" },
              { project: next, label: "Next project" },
            ].map(({ project: item, label }, i) => (
              <Link
                key={label}
                href={`/projects/${item.slug}`}
                className={`rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/70 ${i ? "sm:text-right" : ""}`}
              >
                <span className="block text-sm text-muted">{label}</span>
                <span className="mt-1 block text-lg font-semibold tracking-tight">{item.title}</span>
              </Link>
            ))}
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
