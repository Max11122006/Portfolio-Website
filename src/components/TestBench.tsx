"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import Demo from "./demos/Demo";
import type { DemoId } from "@/data/projects";

const TABS: { id: DemoId; tab: string; title: string; text: string; slug: string; link: string }[] = [
  {
    id: "beam-solver",
    tab: "Load a beam",
    title: "Drag a load along a steel beam",
    text: "A finite element solver works out how the beam bends every time you move something.",
    slug: "beam-solver",
    link: "About the beam solver",
  },
  {
    id: "beam-rig",
    tab: "Fix my experiment",
    title: "Find out why my brass was too stiff",
    text: "My test rig said 144 GPa and the books say 125 at most. See what a badly measured clamp does to the result.",
    slug: "beam-deflection-rig",
    link: "About the test rig",
  },
  {
    id: "tankers",
    tab: "Sort the tankers",
    title: "Get the ferries off the tanker map",
    text: "The problem at the centre of Crude Flow, running on simulated ships.",
    slug: "crude-flow",
    link: "About Crude Flow",
  },
  {
    id: "fuel",
    tab: "Buy cheaper petrol",
    title: "Is the cheaper petrol worth the drive?",
    text: "Set two prices and two distances. The sum is the one in my iPhone app.",
    slug: "fueltracker",
    link: "About FuelTracker",
  },
  {
    id: "meetup",
    tab: "Find a free hour",
    title: "Find a time when everyone’s free",
    text: "Mark when each friend is free, and the scorer from our hackathon app ranks the overlaps.",
    slug: "friendly",
    link: "About Friendly",
  },
];

export default function TestBench() {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = TABS[active];

  // Hold the first download until the bench is about to come into view.
  useEffect(() => {
    if (!panel.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "600px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: TABS.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + TABS.length) % TABS.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="demos" className="pcb px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="portfolio-heading">Try the working parts</h2>
        <p className="mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-[#d5d9cc]">
          Five pieces of my projects, running in your browser. Move things and see what happens.
        </p>
        <div role="tablist" aria-label="Demos" onKeyDown={onKeyDown} className="mt-7 flex flex-wrap gap-2">
          {TABS.map(({ id, tab }, i) => (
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
              className="pcb-tab"
              onClick={() => setActive(i)}
            >
              {tab}
            </button>
          ))}
        </div>
        <div ref={panel} role="tabpanel" id="demo-panel" aria-labelledby={`demo-tab-${current.id}`} className="mt-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{current.title}</h3>
              <p className="mt-1.5 max-w-2xl text-pretty leading-relaxed text-[#d5d9cc]">{current.text}</p>
            </div>
            <Link href={`/projects/${current.slug}`} className="text-sm font-semibold text-[#ffcf70] underline-offset-4 hover:underline">
              {current.link} <span aria-hidden="true">→</span>
            </Link>
          </div>
          {near ? <Demo key={current.id} id={current.id} /> : <div className="demo min-h-[560px]" />}
        </div>
      </div>
    </section>
  );
}
