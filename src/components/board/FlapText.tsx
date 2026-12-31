"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const STEP_MS = 62;

export type FlapTone = "white" | "amber" | "green" | "grey";

interface FlapTextProps {
  text: string;
  /** Number of tiles. Longer text is cut to fit. */
  length: number;
  align?: "left" | "center" | "right";
  tone?: FlapTone;
  /** Largest tile width, as a CSS length. */
  max?: string;
  /** Horizontal space inside the board that tiles can't use. */
  inset?: string;
  /** Tiles across the whole board line, when this row shares it with others. */
  across?: number;
  /** Turn the tiles over once when the page loads, starting after this delay. */
  revealAt?: number;
  className?: string;
}

function fit(text: string, length: number, align: FlapTextProps["align"]) {
  const value = text.toUpperCase().slice(0, length);
  if (align === "right") return value.padStart(length);
  if (align === "center") return value.padStart(Math.floor((length + value.length) / 2)).padEnd(length);
  return value.padEnd(length);
}

/** Turns one tile from its current character to `to`, passing through a few others. */
function turn(tile: HTMLElement, to: string, steps: number, wait: number) {
  let timer = 0;
  let step = 0;
  const next = () => {
    const char = step >= steps ? to : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    tile.dataset.old = tile.textContent ?? "";
    tile.textContent = char;
    tile.animate(
      { transform: ["rotateX(0deg)", "rotateX(-90deg)"] },
      { duration: STEP_MS, easing: "ease-in", pseudoElement: "::before" }
    );
    if (step++ < steps) timer = window.setTimeout(next, STEP_MS);
  };
  timer = window.setTimeout(next, wait);
  return () => window.clearTimeout(timer);
}

/**
 * A row of split-flap tiles. When `text` changes, only the tiles that differ
 * turn over. Decorative: give the same words to screen readers separately.
 */
export default function FlapText({
  text,
  length,
  align = "left",
  tone = "white",
  max = "24px",
  inset = "24px",
  across,
  revealAt,
  className = "",
}: FlapTextProps) {
  const target = fit(text, length, align);
  const [initial] = useState(target);
  const row = useRef<HTMLSpanElement>(null);
  const goal = useRef(initial);

  useEffect(() => {
    if (!row.current || goal.current === target) return;
    const before = goal.current;
    goal.current = target;
    const tiles = Array.from(row.current.children) as HTMLElement[];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tiles.forEach((tile, i) => (tile.textContent = target[i]));
      return;
    }
    const cancels = tiles.flatMap((tile, i) =>
      before[i] === target[i] && tile.textContent === target[i]
        ? []
        : [turn(tile, target[i], target[i] === " " ? 1 : 2 + (i % 3), i * 14)]
    );
    return () => {
      cancels.forEach((cancel) => cancel());
      // Leave no half-turned tiles behind for the next change to start from.
      tiles.forEach((tile, i) => (tile.textContent = target[i]));
    };
  }, [target]);

  return (
    <span
      ref={row}
      aria-hidden="true"
      className={`flap-row flap-${tone} ${revealAt === undefined ? "" : "flap-reveal"} ${className}`}
      style={{ "--n": across ?? length, "--max": max, "--inset": inset } as CSSProperties}
    >
      {Array.from(initial, (char, i) => (
        <i
          key={i}
          className="flap"
          style={revealAt === undefined ? undefined : ({ "--d": `${revealAt + i * 17 + ((i * 7) % 5) * 22}ms` } as CSSProperties)}
        >
          {char}
        </i>
      ))}
    </span>
  );
}
