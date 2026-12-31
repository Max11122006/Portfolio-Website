"use client";

import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { pinTone, worthIt } from "@/lib/demos/fuel";
import type { FuelResult } from "@/lib/demos/fuel";
import { useSize } from "./controls";
import FuelMap from "./FuelMap";

type StationId = "esso" | "supermarket" | "ring-road" | "village";
/** Miles east and south of the car. */
type Point = { x: number; y: number };

const STATIONS: { id: StationId; name: string; price: number; at: Point }[] = [
  { id: "esso", name: "Esso", price: 145.9, at: { x: 1.09, y: -0.5 } },
  { id: "supermarket", name: "Supermarket", price: 131.9, at: { x: -2.6, y: -1.87 } },
  { id: "ring-road", name: "Ring road", price: 130.9, at: { x: 3.9, y: -2.97 } },
  { id: "village", name: "Village garage", price: 138.9, at: { x: -3, y: 1 } },
];

const TANK_LITRES = 50;
const REACH = 5;
/** Room above the map's circle for the verdict. */
const TOP = 92;
const TONES = { green: "#32d363", amber: "#ffc200", red: "#ff7a70", blue: "#0b6bd8" };
const GAUGE = ["Empty", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
const MOVES: Record<string, Point> = {
  ArrowLeft: { x: -0.25, y: 0 },
  ArrowRight: { x: 0.25, y: 0 },
  ArrowUp: { x: 0, y: -0.25 },
  ArrowDown: { x: 0, y: 0.25 },
};

const byId = <T,>(pick: (station: (typeof STATIONS)[number]) => T) =>
  Object.fromEntries(STATIONS.map((station) => [station.id, pick(station)])) as Record<StationId, T>;

const money = (pence: number) => {
  const rounded = Math.round(Math.abs(pence));
  return rounded < 100 ? `${rounded}p` : `£${(rounded / 100).toFixed(2)}`;
};
const miles = (value: number) => `${value.toFixed(1)} mi`;
const distance = ({ x, y }: Point) => Math.hypot(x, y);

/** Keeps a station on the map and off the car. */
function hold({ x, y }: Point): Point {
  const far = Math.hypot(x, y) || 1;
  const scale = Math.min(REACH, Math.max(0.4, far)) / far;
  return { x: x * scale, y: y * scale };
}

function Stepper({ label, value, onStep }: { label: string; value: string; onStep: (by: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-[#b9bcc2]">{label}</span>
      <span className="flex items-center gap-1">
        <button type="button" className="fuel-step" aria-label={`Lower ${label.toLowerCase()}`} onClick={() => onStep(-1)}>
          −
        </button>
        <output className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums">{value}</output>
        <button type="button" className="fuel-step" aria-label={`Raise ${label.toLowerCase()}`} onClick={() => onStep(1)}>
          +
        </button>
      </span>
    </div>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <dt className="text-[#b9bcc2]">{label}</dt>
      <dd className="font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

export default function Fuel() {
  const [ref, width, height] = useSize<HTMLDivElement>();
  const [at, setAt] = useState(() => byId((station) => station.at));
  const [prices, setPrices] = useState(() => byId((station) => station.price));
  const [selected, setSelected] = useState<StationId>("supermarket");
  const [level, setLevel] = useState(4);
  const [card, setCard] = useState(true);
  const [mpg, setMpg] = useState(35);
  const grab = useRef<Point | null>(null);

  const litres = TANK_LITRES * (1 - level / 8);
  const cardDiscount = card ? 10 : 0;
  const results = byId(({ id }) =>
    worthIt({
      essoPrice: prices.esso,
      cardDiscount,
      altPrice: prices[id],
      essoMiles: distance(at.esso),
      altMiles: distance(at[id]),
      mpg,
      litres,
    })
  );
  const essoPrice = results.esso.essoEffective;
  const best = STATIONS.filter(({ id }) => id !== "esso").reduce((a, b) =>
    results[b.id].effectivePrice < results[a.id].effectivePrice ? b : a
  );
  const go = Math.round(results[best.id].netSaving) > 0;
  const tone = (id: StationId) =>
    id === "esso" ? "blue" : pinTone(results[id].effectivePrice, results[best.id].effectivePrice);

  const scale = Math.max(12, Math.min(width - 44, height - TOP - 44) / (2 * REACH));
  const centre = { x: width / 2, y: TOP + (height - TOP - 24) / 2 };

  const move = (id: StationId, to: Point) => setAt((current) => ({ ...current, [id]: hold(to) }));
  const toMiles = (event: PointerEvent): Point => {
    const box = ref.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left - centre.x) / scale, y: (event.clientY - box.top - centre.y) / scale };
  };

  function onKeyDown(event: KeyboardEvent, id: StationId) {
    const by = MOVES[event.key];
    if (!by) return;
    event.preventDefault();
    setSelected(id);
    move(id, { x: at[id].x + by.x, y: at[id].y + by.y });
  }

  return (
    <div className="demo fuel">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div ref={ref} className="relative h-[440px] overflow-hidden sm:h-[540px] lg:h-auto lg:min-h-[600px]">
          <FuelMap
            width={width}
            height={height}
            centre={centre}
            scale={scale}
            target={at[selected]}
            breakEven={selected === "esso" ? 0 : results[selected].breakEvenMiles}
          />

          <div aria-live="polite" className="absolute inset-x-3 top-3 z-20 rounded-xl bg-[#1d1e1f]/95 px-4 py-3 shadow-lg sm:left-4 sm:right-auto sm:top-4 sm:min-w-[340px]">
            <p className="text-lg font-semibold leading-tight tracking-tight">{go ? `Go to ${best.name}` : "Stick with your Esso"}</p>
            <p className={`mt-0.5 text-sm font-medium ${go ? "text-[#32d363]" : "text-[#b9bcc2]"}`}>
              {go ? `You save ${money(results[best.id].netSaving)}, driving included` : "Nowhere here beats it once you count the drive"}
            </p>
          </div>

          <span
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 text-xs font-semibold"
            style={{ left: centre.x, top: centre.y }}
          >
            <span className="block size-4 rounded-full border-[3px] border-white bg-[#0b6bd8] shadow-[0_0_0_6px_rgb(64_156_255/25%)]" />
            <span className="fuel-label absolute right-full whitespace-nowrap top-1/2 mr-2.5 -translate-y-1/2">You</span>
          </span>

          {STATIONS.map(({ id, name }) => {
            const price = id === "esso" ? essoPrice : results[id].effectivePrice;
            const active = id === selected;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                aria-label={`${name}, ${price.toFixed(1)}p a litre with the drive, ${miles(distance(at[id]))} away. Arrow keys move it.`}
                className="fuel-pin"
                style={{ left: centre.x + at[id].x * scale, top: centre.y + at[id].y * scale, zIndex: active ? 12 : 11, "--pin": TONES[tone(id)] } as CSSProperties}
                onClick={() => setSelected(id)}
                onKeyDown={(event) => onKeyDown(event, id)}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  const from = toMiles(event);
                  grab.current = { x: at[id].x - from.x, y: at[id].y - from.y };
                  setSelected(id);
                }}
                onPointerMove={(event) => {
                  if (!grab.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  const to = toMiles(event);
                  move(id, { x: to.x + grab.current.x, y: to.y + grab.current.y });
                }}
                onPointerUp={() => (grab.current = null)}
                onPointerCancel={() => (grab.current = null)}
              >
                <span className={`fuel-bubble ${id === "esso" ? "text-white" : "text-[#111]"}`}>{Math.round(price)}p</span>
                <span className="fuel-label absolute left-1/2 top-full whitespace-nowrap mt-0.5 -translate-x-1/2 text-xs font-semibold">{name}</span>
              </button>
            );
          })}

          <p className="fuel-label absolute inset-x-4 bottom-3 text-xs font-medium">Drag a pin to move it. Its price includes the drive.</p>
        </div>

        <div className="flex flex-col gap-3 bg-black p-3 sm:p-4">
          <ul className="overflow-hidden rounded-xl bg-[#1d1e1f]">
            {STATIONS.map(({ id, name }) => (
              <li key={id} className="border-b border-white/10 last:border-0">
                <Station
                  id={id}
                  name={name}
                  open={id === selected}
                  color={TONES[tone(id)]}
                  price={prices[id]}
                  away={distance(at[id])}
                  result={results[id]}
                  litres={litres}
                  onOpen={() => setSelected(id)}
                  onPrice={(by) => setPrices((current) => ({ ...current, [id]: Math.min(179.9, Math.max(110.9, current[id] + by)) }))}
                />
              </li>
            ))}
          </ul>

          <div className="flex flex-1 flex-col justify-between gap-3 rounded-xl bg-[#1d1e1f] px-4 py-3.5">
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <label htmlFor="fuel-gauge" className="text-[#b9bcc2]">
                  In the tank
                </label>
                <output htmlFor="fuel-gauge" className="font-semibold tabular-nums">
                  {Math.round(litres)} L to fill up
                </output>
              </div>
              <div className="mt-1 flex items-center gap-2.5 text-sm font-bold text-[#b9bcc2]">
                <span aria-hidden="true">E</span>
                <input
                  id="fuel-gauge"
                  type="range"
                  className="fuel-gauge"
                  min={0}
                  max={8}
                  value={level}
                  aria-valuetext={GAUGE[level]}
                  onChange={(event) => setLevel(Math.min(7, Number(event.target.value)))}
                />
                <span aria-hidden="true">F</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span id="fuel-card" className="text-sm text-[#b9bcc2]">
                Esso fuel card, 10p off
              </span>
              <button type="button" role="switch" aria-checked={card} aria-labelledby="fuel-card" className="fuel-switch" onClick={() => setCard(!card)} />
            </div>
            <Stepper label="Your car" value={`${mpg} mpg`} onStep={(by) => setMpg(Math.min(70, Math.max(15, mpg + by * 5)))} />
          </div>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-3 text-sm leading-relaxed text-[#b9bcc2] sm:px-6">
        A made-up town with example prices, and a grey ring every mile. The sums, pin colours and straight-line distances work the way they do in the app.
      </p>
    </div>
  );
}

function Station({
  id,
  name,
  open,
  color,
  price,
  away,
  result,
  litres,
  onOpen,
  onPrice,
}: {
  id: StationId;
  name: string;
  open: boolean;
  color: string;
  price: number;
  away: number;
  result: FuelResult;
  litres: number;
  onOpen: () => void;
  onPrice: (by: number) => void;
}) {
  const esso = id === "esso";
  const net = Math.round(result.netSaving);
  const cost = (esso ? result.essoEffective : price) * litres;

  return (
    <div className="relative py-1 pl-4 pr-3">
      <span aria-hidden="true" className="absolute inset-y-2.5 left-1.5 w-1 rounded-full" style={{ background: color }} />
      <button type="button" aria-expanded={open} aria-controls={`fuel-${id}`} onClick={onOpen} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 text-left">
        <span>
          <span className="block text-[15px] font-semibold leading-tight">{name}</span>
          <span className="text-xs text-[#b9bcc2]">{miles(away)} away</span>
        </span>
        <span className="text-right">
          <span className="block text-[15px] font-semibold leading-tight tabular-nums">£{(cost / 100).toFixed(2)}</span>
          <span className={`text-xs font-medium ${esso ? "text-[#b9bcc2]" : net > 0 ? "text-[#32d363]" : "text-[#ff8a80]"}`}>
            {esso ? "to fill" : net > 0 ? `Save ${money(net)}` : net === 0 ? "No saving" : `${money(net)} worse off`}
          </span>
        </span>
      </button>
      <div id={`fuel-${id}`} hidden={!open} className="pb-2.5">
        <Stepper label="Pump price" value={`${price.toFixed(1)}p`} onStep={onPrice} />
        {esso ? (
          <p className="mt-1.5 text-sm leading-snug text-[#b9bcc2]">
            {result.essoEffective < price ? `${result.essoEffective.toFixed(1)}p with your card. ` : ""}The others are measured against this.
          </p>
        ) : (
          <dl className="mt-1.5 space-y-1.5">
            <Line label={result.grossSaving >= 0 ? "Cheaper at the pump by" : "Dearer at the pump by"}>{money(result.grossSaving)}</Line>
            <Line label="Fuel for the extra drive">{money(result.detourCost)}</Line>
          </dl>
        )}
      </div>
    </div>
  );
}
