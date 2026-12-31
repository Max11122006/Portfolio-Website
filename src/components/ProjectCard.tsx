"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import StatusTag from "./StatusTag";
import type { Project } from "@/data/projects";

export default function ProjectCard({ project, headingLevel = 3 }: { project: Project; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const video = useRef<HTMLVideoElement>(null);
  const [previewing, setPreviewing] = useState(false);

  // The clip only downloads once someone points at the card.
  function preview(on: boolean) {
    const element = video.current;
    if (!element) return;
    if (on && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPreviewing(on);
    if (on) element.play().catch(() => setPreviewing(false));
    else element.pause();
  }

  const links = [
    { href: project.links.website, text: "Website", label: `Visit the ${project.title} website` },
    { href: project.links.demo, text: "Live version", label: `Open the live version of ${project.title}` },
    { href: project.links.repo, text: "GitHub", label: `${project.title} on GitHub` },
  ].filter((link) => link.href);

  return (
    <article
      className="group relative flex h-full flex-col rounded-xl border border-border bg-surface transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-accent/70 hover:shadow-[0_18px_40px_-24px_rgb(26_20_16/0.5)] motion-reduce:hover:translate-y-0"
      onPointerEnter={(event) => event.pointerType === "mouse" && preview(true)}
      onPointerLeave={() => preview(false)}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-[11px] border-b border-border bg-surface-alt">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          className="object-cover object-top"
          sizes="(min-width: 1152px) 360px, (min-width: 640px) 46vw, 94vw"
        />
        {project.video && (
          <video
            ref={video}
            src={project.video.src}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            className={`absolute inset-0 size-full object-cover object-top transition-opacity duration-200 ${previewing ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">{project.category}</p>
          {project.status && <StatusTag status={project.status} />}
        </div>
        <Heading className="text-xl font-semibold tracking-tight">
          <Link
            href={`/projects/${project.slug}`}
            className="rounded-sm after:absolute after:inset-0 after:rounded-xl after:content-[''] group-hover:text-accent focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
          >
            {project.title}
          </Link>
        </Heading>
        {project.hook && <p className="mt-2 text-pretty leading-relaxed text-muted">{project.hook}</p>}
        <ul aria-label="Tools and techniques" className="mb-4 mt-4 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 3).map((tag) => (
            <li key={tag} className="rounded border border-border bg-background px-2 py-1 font-mono text-xs text-muted">
              {tag}
            </li>
          ))}
        </ul>
        {links.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3.5">
            {links.map(({ href, text, label }) => (
              <a key={text} href={href} aria-label={label} className="portfolio-link relative z-10">
                {text} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
