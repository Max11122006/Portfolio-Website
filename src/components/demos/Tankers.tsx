"use client";

import { useEffect, useRef, useState } from "react";
import { LAND_PATH } from "@/lib/demos/land-path";
import { DemoLayout, Options, Readout, prefersReducedMotion, useWidth } from "./controls";

/** Main tanker routes, simplified from Crude Flow, as [longitude, latitude]. */
const LANES: [number, number][][] = [
  [[50.5, 27.5], [54.5, 25.6], [56.5, 26.3], [58.8, 24.6], [61, 20.5], [57, 15.5], [51, 13], [46, 12.1], [43.3, 12.7], [40.5, 16.5], [37.5, 21.5], [34.5, 26.5], [32.4, 30], [32, 32], [24, 34.2], [15, 35.6], [10.5, 37.8], [3, 37.6], [-5.5, 36]],
  [[56.5, 26.3], [60.5, 20], [55, 9], [50.5, 0], [45.5, -9], [41, -20], [34, -30], [24, -35.3], [17.5, -35], [10, -29], [0, -18], [-12, -4], [-22, 12], [-40, 30]],
  [[4, 3.5], [-2, 3], [-9, 3.5], [-18, 12], [-27, 25], [-42, 34], [-58, 34], [-72, 29], [-79, 26.4], [-81.5, 24], [-87, 26.5]],
  [[28, 59.9], [23.5, 59.3], [19.5, 57.6], [15.5, 55.4], [12.2, 55], [10.8, 57.6], [6, 57], [3, 53.5], [1.4, 51.1], [-5, 49.3], [-11, 46], [-10.5, 37.5], [-5.5, 36]],
  [[73, 6], [80, 5.4], [90, 5.8], [95, 6], [99.5, 3.4], [103.6, 1.2], [106, 3], [110, 8], [114.5, 14], [119, 20.5], [123, 27], [128, 31.5], [131, 31.2], [137, 33.5]],
];
const PLACES = [
  { name: "Hormuz", at: [56.5, 26.3], dx: 9, dy: -8 },
  { name: "Suez", at: [32.4, 30], dx: -9, dy: 16 },
  { name: "Malacca", at: [101.5, 2.4], dx: -10, dy: 20 },
  { name: "Cape of Good Hope", at: [19, -35], dx: 6, dy: 13 },
] as const;
const OTHERS = ["car ferry", "container ship", "fishing boat", "bulk carrier", "cruise ship", "tug"];

const COUNT = 170;
const TANKERS = 58;
/** Seconds a ship keeps its details in the browser when nothing remembers them. */
const FORGET_AFTER = 1.4;

interface Ship {
  id: number;
  lane: number;
  along: number;
  speed: number;
  off: number;
  tanker: boolean;
  type: string;
  /** Seconds until the ship next says what it is. */
  nextIdentity: number;
  every: number;
  /** When it was last identified, or -Infinity. */
  identified: number;
}

/** Small repeatable random numbers, so every visit starts from the same scene. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function makeShips(): Ship[] {
  const next = random(7);
  return Array.from({ length: COUNT }, (_, i) => {
    const every = 7 + next() * 16;
    return {
      id: 1000 + Math.floor(next() * 8999),
      lane: i % LANES.length,
      along: next(),
      speed: (0.0022 + next() * 0.002) * (next() < 0.5 ? -1 : 1),
      off: (next() - 0.5) * 9,
      tanker: i < TANKERS,
      type: i < TANKERS ? "tanker" : OTHERS[Math.floor(next() * OTHERS.length)],
      every,
      nextIdentity: next() * every,
      identified: -Infinity,
    };
  });
}

const toMap = ([lon, lat]: readonly [number, number]) => [(lon + 100) * 4, (68 - lat) * 4] as const;
const PATHS = LANES.map((lane) => {
  const points = lane.map(toMap);
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
});

function positionOf(ship: Ship) {
  const { points, lengths, total } = PATHS[ship.lane];
  const distance = ship.along * total;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < distance) i++;
  const part = (distance - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
  const [x0, y0] = points[i - 1];
  const [x1, y1] = points[i];
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  return [
    x0 + (x1 - x0) * part - ((y1 - y0) / length) * ship.off * 0.7,
    y0 + (y1 - y0) * part + ((x1 - x0) / length) * ship.off * 0.7,
  ];
}

interface Sim {
  time: number;
  ships: Ship[];
  log: string[];
}

function advance(sim: Sim, seconds: number, remembers: boolean) {
  sim.time += seconds;
  for (const ship of sim.ships) {
    ship.along += ship.speed * seconds;
    if (ship.along > 1 || ship.along < 0) {
      ship.speed *= -1;
      ship.along = Math.min(1, Math.max(0, ship.along));
    }
    ship.nextIdentity -= seconds;
    if (ship.nextIdentity <= 0) {
      ship.nextIdentity = ship.every;
      const known = remembers && ship.identified > -Infinity;
      ship.identified = sim.time;
      if (!known) {
        const ending = ship.tanker ? "stays" : remembers ? "removed" : "removed for now";
        sim.log = [`Ship ${ship.id}: ${ship.type}, ${ending}`, ...sim.log].slice(0, 3);
      }
    }
  }
}

/** Forgets every ship. With `ahead`, runs on that many seconds straight away. */
function restart(sim: Sim, remembers: boolean, ahead: number) {
  for (const ship of sim.ships) ship.identified = -Infinity;
  sim.log = [];
  for (let passed = 0; passed < ahead; passed += 0.1) advance(sim, 0.1, remembers);
}

const isKnown = (sim: Sim, ship: Ship, remembers: boolean) =>
  remembers ? ship.identified > -Infinity : sim.time - ship.identified < FORGET_AFTER;

function count(sim: Sim, remembers: boolean) {
  let shown = 0;
  let wrong = 0;
  for (const ship of sim.ships) {
    if (isKnown(sim, ship, remembers) && !ship.tanker) continue;
    shown++;
    if (!ship.tanker) wrong++;
  }
  return { shown, wrong, log: sim.log };
}

function draw(canvas: HTMLCanvasElement, land: Path2D, sim: Sim, remembers: boolean, width: number, height: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  // Fill the frame. On narrow screens, keep the Gulf and Suez in view.
  const scale = Math.max(width / 960, height / 440);
  const x0 = Math.min(0, Math.max(width - 960 * scale, width / 2 - 560 * scale));
  const y0 = (height - 440 * scale) / 2;

  context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * x0, ratio * y0);
  context.fillStyle = "#0c1622";
  context.fillRect(-x0 / scale, -y0 / scale, width / scale, height / scale);
  context.fillStyle = "#1e2c3b";
  context.fill(land);
  context.strokeStyle = "#35485c";
  context.lineWidth = 0.8 / scale;
  context.stroke(land);

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const place = (x: number, y: number) => [x0 + x * scale, y0 + y * scale] as const;
  const size = width < 520 ? 2.6 : 3.2;
  for (const ship of sim.ships) {
    const known = isKnown(sim, ship, remembers);
    if (known && !ship.tanker) continue;
    const [mx, my] = positionOf(ship);
    const [x, y] = place(mx, my);
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    if (known) {
      context.fillStyle = "#ffbb33";
      context.fill();
    } else {
      context.strokeStyle = "#9fb4c9";
      context.lineWidth = 1.3;
      context.stroke();
    }
  }

  context.font = "500 12px system-ui, sans-serif";
  context.fillStyle = "#e6ecf2";
  for (const { name, at, dx, dy } of PLACES) {
    const [x, y] = place(...toMap(at));
    context.textAlign = dx < 0 ? "right" : dx > 0 ? "left" : "center";
    context.fillText(name, x + dx, y + dy);
  }
}

export default function Tankers() {
  const [ref, width] = useWidth<HTMLDivElement>();
  const height = Math.max(260, Math.round(width * 0.47));
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>({ time: 0, ships: makeShips(), log: [] });
  const [mode, setMode] = useState<"forgets" | "remembers">("forgets");
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [stats, setStats] = useState({ shown: COUNT, wrong: COUNT - TANKERS, log: [] as string[] });

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const land = new Path2D(LAND_PATH);
    const remembers = mode === "remembers";
    let frame = 0;
    let last = 0;
    let sinceStats = 0;
    let visible = true;
    const render = () => draw(element, land, sim.current, remembers, width, height);

    const loop = (now: number) => {
      const seconds = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      advance(sim.current, seconds, remembers);
      sinceStats += seconds;
      if (sinceStats > 0.5) {
        sinceStats = 0;
        setStats(count(sim.current, remembers));
      }
      render();
      frame = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused) frame = requestAnimationFrame(loop);
    });
    observer.observe(element);
    render();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [mode, paused, width, height]);

  function change(next: "forgets" | "remembers") {
    // While paused, skip ahead so the still picture shows the difference.
    restart(sim.current, next === "remembers", paused ? 24 : 0);
    setStats(count(sim.current, next === "remembers"));
    setMode(next);
  }

  return (
    <DemoLayout
      controls={
        <>
          <Options
            label="When a ship says what it is, the server"
            options={[
              { value: "forgets", label: "Forgets it" },
              { value: "remembers", label: "Remembers it" },
            ]}
            value={mode}
            onChange={change}
          />
          <div className="grid grid-cols-2 gap-4">
            <Readout label="On the map" value={String(stats.shown)} />
            <Readout label="Not really tankers" value={String(stats.wrong)} />
          </div>
          <div className="min-h-[5.5rem]">
            <p className="text-sm text-muted">Latest identities</p>
            <ul className="mt-1.5 space-y-1 text-sm leading-snug">
              {stats.log.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <button type="button" className="demo-option mt-auto self-start" onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        </>
      }
      note="Simulated ships on real tanker routes. Ships send their position far more often than their type, so a map that forgets fills up with ferries. Switch to “Remembers it” and watch it clear."
    >
      <div ref={ref}>
        <canvas
          ref={canvas}
          role="img"
          aria-label="World map of simulated ships on the main tanker routes, with Hormuz, Suez, Malacca and the Cape of Good Hope marked."
          style={{ width, height }}
          className="block rounded-lg"
        />
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-[#0c1622]">
              <span className="size-2 rounded-full bg-[#ffbb33]" />
            </span>
            Known tanker
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-[#0c1622]">
              <span className="size-2 rounded-full border border-[#9fb4c9]" />
            </span>
            Could be anything
          </span>
        </div>
      </div>
    </DemoLayout>
  );
}
