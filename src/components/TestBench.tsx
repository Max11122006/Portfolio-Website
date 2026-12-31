"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import Demo from "./demos/Demo";
import type { DemoId, Project } from "@/data/projects";

const DEMOS: { id: DemoId; tab: string; task: string; text: string }[] = [
  {
    id: "beam-solver",
    tab: "Load a beam",
    task: "Drag a load along a steel beam.",
    text: "The solver works out how it bends every time you move something.",
  },
  {
    id: "beam-rig",
    tab: "Fix my experiment",
    task: "Find out why my brass was too stiff.",
    text: "My rig said 144 GPa and the books say 125 at most. See what a badly measured clamp does to the result.",
  },
  {
    id: "tankers",
    tab: "Sort the tankers",
    task: "Get the ferries off the tanker map.",
    text: "The problem at the centre of the project, running on simulated ships.",
  },
  {
    id: "fuel",
    tab: "Buy cheaper petrol",
    task: "Is the cheaper petrol worth the drive?",
    text: "Drag the stations around the map and change their prices. The sums are the ones in my iPhone app.",
  },
  {
    id: "meetup",
    tab: "Find a free hour",
    task: "Find a time when everyone’s free.",
    text: "Mark when each friend is free, and the scorer from the app ranks the overlaps.",
  },
];

export type BenchProject = Pick<Project, "slug" | "title" | "category" | "hook" | "image" | "demo">;

export default function TestBench({ projects }: { projects: BenchProject[] }) {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const benches = DEMOS.flatMap((demo) => {
    const project = projects.find((candidate) => candidate.demo === demo.id);
    return project ? [{ ...demo, project }] : [];
  });
  const { project, ...current } = benches[active];

  // Hold the first download until the bench is about to come into view.
  useEffect(() => {
    if (!panel.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "600px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: benches.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + benches.length) % benches.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="demos" className="pcb px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="portfolio-heading">Try the working parts</h2>
        <p className="mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-[#d5d9cc]">
          Pick a project and use a piece of it here in your browser.
        </p>
        <div role="tablist" aria-label="Projects with demos" onKeyDown={onKeyDown} className="mt-7 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
          {benches.map(({ id, tab, project: { title } }, i) => (
            <button
              key={id}
              ref={(element) => {
                tabs.current[i] = element;
              }}
              type="button"
              role="tab"
              id={`demo-tab-${id}`}
              aria-selected={i === active}
              aria-controls="demo-panel"
              tabIndex={i === active ? 0 : -1}
              className="pcb-tab last:col-span-2 lg:last:col-span-1"
              onClick={() => setActive(i)}
            >
              <span className="text-[15px] font-semibold leading-tight">{title}</span>
              <span className="mt-1 text-[13px] leading-tight text-[#c3cbbd]">{tab}</span>
            </button>
          ))}
        </div>
        <div ref={panel} role="tabpanel" id="demo-panel" aria-labelledby={`demo-tab-${current.id}`} className="mt-5">
          <div className="bench-plate">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-4 sm:flex-nowrap sm:p-6">
              <Image
                key={project.image}
                src={project.image}
                alt=""
                width={320}
                height={180}
                className="aspect-video w-24 shrink-0 rounded-md border border-border object-cover sm:w-44"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{project.title}</h3>
                <p className="mt-1 text-sm text-muted sm:text-base">{project.category}</p>
                <p className="mt-2 hidden max-w-xl text-pretty leading-relaxed sm:block">{project.hook}</p>
              </div>
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-foreground px-4 text-sm font-semibold text-white transition-colors hover:bg-accent sm:w-auto sm:shrink-0"
              >
                See the project
              </Link>
            </div>
            <p className="border-t border-border px-4 py-3 text-pretty leading-relaxed text-muted sm:px-6">
              <strong className="font-semibold text-foreground">{current.task}</strong> {current.text}
            </p>
          </div>
          {near ? <Demo key={current.id} id={current.id} /> : <div className="demo min-h-[560px]" />}
        </div>
      </div>
    </section>
  );
}
