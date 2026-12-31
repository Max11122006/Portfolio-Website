"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FlapText from "./FlapText";
import type { FlapTone } from "./FlapText";

/** Each line, and where it breaks on a phone. */
const LINES = [
  ["MEng aerospace", "engineering"],
  ["Founder of", "Packsync"],
  ["2nd at Build", "with Gemma"],
  ["Open to", "internships"],
  ["MEng aerospace", "engineering"],
];

const STATUS_COLOR = { white: "text-[#f0f0f0]", amber: "text-[#ffbb33]", green: "text-[#6fdc8c]", grey: "text-[#a8a49c]" };

interface Departure {
  slug: string;
  since: string;
  name: string;
  kind: string;
  status: string;
  tone: FlapTone;
}

const DEPARTURES: Departure[] = [
  { slug: "packsync", since: "Sep 26", name: "Packsync", kind: "Startup", status: "Live", tone: "green" },
  { slug: "hwu-arab-society", since: "Nov 26", name: "Arab Society", kind: "Website", status: "In progress", tone: "amber" },
  { slug: "backed", since: "Jul 26", name: "BACKED", kind: "Hackathon", status: "2nd of 20", tone: "white" },
  { slug: "fueltracker", since: "Apr 26", name: "FuelTracker", kind: "iOS app", status: "Try demo", tone: "white" },
  { slug: "crude-flow", since: "Mar 26", name: "Crude Flow", kind: "Live data", status: "Try demo", tone: "white" },
  { slug: "beam-deflection-rig", since: "Apr 25", name: "Beam rig", kind: "Lab work", status: "Try demo", tone: "white" },
];

/** Edinburgh time, updated on the minute. Empty until the page has loaded. */
function useClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
    let timer = 0;
    const tick = () => {
      setTime(format.format(new Date()));
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return time;
}

function DepartureRow({ slug, since, name, kind, status, tone, index }: Departure & { index: number }) {
  const [boarding, setBoarding] = useState(false);
  const row = { inset: "72px", across: 39, max: "25px", revealAt: 420 + index * 110 };

  return (
    <li>
      <Link
        href={`/projects/${slug}`}
        aria-label={`${name}, ${kind}, ${status}`}
        className="board-link -mx-1.5 block px-1.5 py-[3px]"
        onPointerEnter={() => setBoarding(true)}
        onPointerLeave={() => setBoarding(false)}
        onFocus={() => setBoarding(true)}
        onBlur={() => setBoarding(false)}
      >
        <span className="hidden justify-between gap-2 md:flex">
          <FlapText {...row} text={since} length={6} tone="grey" />
          <FlapText {...row} text={name} length={12} tone="amber" />
          <FlapText {...row} text={kind} length={10} />
          <FlapText {...row} text={boarding ? "Boarding" : status} length={11} tone={boarding ? "green" : tone} />
        </span>
        <span className="flex items-center justify-between gap-2 md:hidden">
          <FlapText text={name} length={12} tone="amber" inset="118px" max="24px" revealAt={420 + index * 110} />
          <span className={`font-mono text-xs font-semibold ${STATUS_COLOR[tone]}`}>{status}</span>
        </span>
      </Link>
    </li>
  );
}

export default function DeparturesBoard() {
  const time = useClock();
  const [line, setLine] = useState(0);

  // Runs through the lines once, then rests, so nothing on the page moves forever.
  useEffect(() => {
    if (line >= LINES.length - 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setLine(line + 1), line === 0 ? 4200 : 3200);
    return () => window.clearTimeout(timer);
  }, [line]);

  return (
    <div className="board px-3 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col items-center gap-1.5 sm:gap-2">
        <span className="hidden flex-col items-center gap-2 md:flex">
          <FlapText text="Maksymilian Dubowski" length={20} max="42px" inset="60px" revealAt={0} />
          <FlapText text={LINES[line].join(" ")} length={26} align="center" tone="amber" max="27px" inset="60px" revealAt={260} />
        </span>
        <span className="flex flex-col items-center gap-1.5 md:hidden">
          <FlapText text="Maksymilian" length={11} max="40px" inset="24px" revealAt={0} />
          <FlapText text="Dubowski" length={11} max="40px" inset="24px" revealAt={120} />
          <FlapText text={LINES[line][0]} length={14} align="center" tone="amber" max="26px" inset="24px" revealAt={260} className="mt-1.5" />
          <FlapText text={LINES[line][1]} length={14} align="center" tone="amber" max="26px" inset="24px" revealAt={330} />
        </span>
      </div>

      <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-3.5 font-mono text-xs text-[#b5b0a6] sm:mt-6">
        <p>Departures</p>
        <p className="flex items-center gap-2">
          Edinburgh
          <FlapText text={time} length={5} max="13px" across={29} inset="0px" />
        </p>
      </div>

      <ul className="mt-2.5">
        {DEPARTURES.map((departure, index) => (
          <DepartureRow key={departure.slug} {...departure} index={index} />
        ))}
      </ul>
    </div>
  );
}
