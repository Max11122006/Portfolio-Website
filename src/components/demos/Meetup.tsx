"use client";

import { useRef, useState } from "react";
import { bestSlots } from "@/lib/demos/meetup";
import type { Block, Slot } from "@/lib/demos/meetup";
import { DemoLayout } from "./controls";

const PEOPLE = ["You", "Sam", "Priya", "Leo"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const FIRST = 9;
const HOURS = 9;

/** free[day][person] lists the hours each person starts out free. */
const START = [
  [[9, 10, 14, 15], [10, 11, 15, 16], [9, 13, 14], [16, 17]],
  [[11, 12, 13], [12, 13, 14], [12, 13, 16], [9, 10, 12, 13]],
  [[], [9, 10, 11], [14, 15, 16, 17], [10, 11, 15]],
  [[13, 14, 15, 16], [9, 14, 15], [10, 11, 12], [14, 15, 16]],
  [[9, 10], [15, 16, 17], [15, 16], [13, 14, 15, 16]],
];

const key = (day: number, person: number, hour: number) => `${day}-${person}-${hour}`;
const startingCells = () =>
  new Set(START.flatMap((people, day) => people.flatMap((hours, person) => hours.map((hour) => key(day, person, hour)))));

function toBlocks(cells: Set<string>): Block[] {
  const blocks: Block[] = [];
  for (let day = 0; day < DAYS.length; day++) {
    PEOPLE.forEach((person, p) => {
      let start = -1;
      for (let hour = FIRST; hour <= FIRST + HOURS; hour++) {
        const free = hour < FIRST + HOURS && cells.has(key(day, p, hour));
        if (free && start < 0) start = hour;
        if (!free && start >= 0) {
          blocks.push({ person, day, start: start * 60, end: hour * 60 });
          start = -1;
        }
      }
    });
  }
  return blocks;
}

const clock = (minutes: number) => `${String(minutes / 60).padStart(2, "0")}:00`;
const names = (slot: Slot) => {
  const people = PEOPLE.filter((person) => slot.people.includes(person));
  if (people.length === PEOPLE.length) return "Everyone";
  return `${people.slice(0, -1).join(", ")} and ${people.at(-1)}`;
};

export default function Meetup() {
  const [cells, setCells] = useState(startingCells);
  const [day, setDay] = useState(1);
  const painting = useRef<boolean | null>(null);
  const slots = bestSlots(toBlocks(cells));
  const today = slots.filter((slot) => slot.day === day);
  const inSlot = (hour: number) => today.some((slot) => hour * 60 >= slot.start && hour * 60 < slot.end);

  function paint(cell: string, free: boolean) {
    setCells((current) => {
      if (current.has(cell) === free) return current;
      const next = new Set(current);
      if (free) next.add(cell);
      else next.delete(cell);
      return next;
    });
  }

  return (
    <DemoLayout
      controls={
        <div aria-live="polite">
          <p className="text-sm text-muted">Best times this week</p>
          {slots.length === 0 && <p className="mt-2 leading-relaxed">No two people are free at the same time yet.</p>}
          <ol className="mt-3 space-y-2.5">
            {slots.map((slot, i) => (
              <li key={`${slot.day}-${slot.start}`}>
                <button
                  type="button"
                  onClick={() => setDay(slot.day)}
                  className={`w-full cursor-pointer rounded-lg border bg-surface p-3.5 text-left hover:border-accent ${i === 0 ? "border-[#1b5e20]" : "border-border"}`}
                >
                  <span className="block font-semibold tabular-nums">
                    {DAYS[slot.day]}, {clock(slot.start)} to {clock(slot.end)}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {names(slot)} · {slot.score} points
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      }
      note="Points are people × minutes, so a long slot for two can tie with a short one for four. This is the scoring Friendly uses, with made-up friends."
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Day">
        {DAYS.map((name, i) => (
          <button key={name} type="button" className="demo-option" aria-pressed={i === day} onClick={() => setDay(i)}>
            {name.slice(0, 3)}
          </button>
        ))}
      </div>
      <p className="mb-4 mt-4 text-sm text-muted">Tap or drag to mark when each person is free.</p>
      <div
        className="select-none"
        onPointerUp={() => (painting.current = null)}
        onPointerLeave={() => (painting.current = null)}
        onPointerCancel={() => (painting.current = null)}
      >
        <div className="grid grid-cols-[44px_repeat(9,minmax(0,1fr))] gap-1 text-center font-mono text-xs text-muted sm:grid-cols-[60px_repeat(9,minmax(0,1fr))]">
          <span />
          {Array.from({ length: HOURS }, (_, i) => (
            <span key={i} className={inSlot(FIRST + i) ? "font-semibold text-foreground" : ""}>
              {FIRST + i}
            </span>
          ))}
        </div>
        {PEOPLE.map((person, p) => (
          <div key={person} className="mt-1 grid grid-cols-[44px_repeat(9,minmax(0,1fr))] items-center gap-1 sm:grid-cols-[60px_repeat(9,minmax(0,1fr))]">
            <span className="text-sm">{person}</span>
            {Array.from({ length: HOURS }, (_, i) => {
              const hour = FIRST + i;
              const cell = key(day, p, hour);
              const free = cells.has(cell);
              const best = free && today.some((slot) => slot.people.includes(person) && hour * 60 >= slot.start && hour * 60 < slot.end);
              return (
                <button
                  key={cell}
                  type="button"
                  aria-pressed={free}
                  aria-label={`${person} free at ${hour}:00 on ${DAYS[day]}`}
                  className={`h-11 cursor-pointer touch-none rounded border sm:h-12 ${
                    best
                      ? "border-[#1b5e20] bg-[#2e7d32]"
                      : free
                        ? "border-[#9cc3a0] bg-[#cfe6d1]"
                        : "border-border bg-background hover:border-accent"
                  }`}
                  onPointerDown={(event) => {
                    event.currentTarget.releasePointerCapture(event.pointerId);
                    painting.current = !free;
                    paint(cell, !free);
                  }}
                  onPointerMove={(event) => {
                    if (painting.current === null) return;
                    const target = document.elementFromPoint(event.clientX, event.clientY);
                    const under = target instanceof HTMLElement ? target.dataset.cell : undefined;
                    if (under) paint(under, painting.current);
                  }}
                  onClick={(event) => {
                    // Keyboard presses arrive as clicks with no pointer behind them.
                    if (event.detail === 0) paint(cell, !free);
                  }}
                  data-cell={cell}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm border border-[#9cc3a0] bg-[#cfe6d1]" /> Free
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-[#2e7d32]" /> In one of the best times
        </span>
      </div>
    </DemoLayout>
  );
}
