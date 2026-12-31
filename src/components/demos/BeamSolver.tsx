"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import { solveBeam } from "@/lib/demos/beam";
import type { BeamInput, BeamResult, Support } from "@/lib/demos/beam";
import { DemoLayout, INK, Options, Readout, Slider, useWidth } from "./controls";

const LENGTH = 4;
const SUPPORTS = [
  { value: "simply", label: "Two supports" },
  { value: "cantilever", label: "One end fixed" },
  { value: "propped", label: "Fixed + prop" },
  { value: "fixed", label: "Both ends fixed" },
] as const satisfies readonly { value: Support; label: string }[];

const START: BeamInput = { length: LENGTH, EI: 1.68e6, support: "propped", load: 12_000, position: 2.4, udl: 2_000 };

function solveTimed(input: BeamInput) {
  const started = performance.now();
  const result = solveBeam(input);
  return { input, result, ms: performance.now() - started };
}

/** Value at x on a line sampled at points that may repeat (jumps are kept). */
function sample(xs: number[], ys: number[], x: number) {
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1] && xs[i + 1] > xs[i]) {
      return ys[i] + ((ys[i + 1] - ys[i]) * (x - xs[i])) / (xs[i + 1] - xs[i]);
    }
  }
  return ys[ys.length - 1];
}

const PAD = 26;

const signed = (value: number) => `${value < -0.05 ? "−" : ""}${Math.abs(value).toFixed(1)}`;

function Beam({ width, input, result }: { width: number; input: BeamInput; result: BeamResult }) {
  const height = 196;
  const base = 100;
  const x = (metres: number) => PAD + (metres / LENGTH) * (width - 2 * PAD);
  const peak = Math.abs(result.maxDeflection.value);
  // Small bends still show, and large ones stay inside the picture.
  const scale = peak === 0 ? 0 : (14 + 34 * Math.min(1, peak / 0.03)) / peak;
  const y = (metres: number) => base + sample(result.x, result.deflection, metres) * scale;
  const line = result.x.map((at, i) => `${x(at).toFixed(1)},${(base + result.deflection[i] * scale).toFixed(1)}`).join(" ");
  const { support, load, position, udl } = input;
  const loadX = x(position);
  const loadLength = 16 + (load / 20_000) * 34;

  const pin = (at: number) => (
    <g>
      <path d={`M${at} ${base + 5}l-10 17h20z`} fill="#d8dadd" stroke="#6d7277" strokeWidth="1.5" />
      <line x1={at - 15} x2={at + 15} y1={base + 23} y2={base + 23} stroke="#6d7277" strokeWidth="1.5" />
    </g>
  );
  const wall = (side: "left" | "right") => {
    const at = side === "left" ? x(0) : x(LENGTH);
    const from = side === "left" ? at - 14 : at;
    return (
      <g>
        <rect x={from} y={base - 28} width="14" height="56" fill="#d8dadd" />
        <line x1={at} x2={at} y1={base - 28} y2={base + 28} stroke="#6d7277" strokeWidth="2" />
      </g>
    );
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block" aria-hidden="true">
      <line x1={x(0)} x2={x(LENGTH)} y1={base} y2={base} stroke={INK.axis} strokeDasharray="4 5" />
      {support === "simply" ? pin(x(0)) : wall("left")}
      {(support === "simply" || support === "propped") && pin(x(LENGTH))}
      {support === "fixed" && wall("right")}
      {udl > 0 &&
        Array.from({ length: 13 }, (_, i) => {
          const at = (LENGTH * i) / 12;
          const size = 7 + (udl / 10_000) * 14;
          return (
            <path
              key={i}
              d={`M${x(at)} ${y(at) - 8 - size}v${size}m-3 -4l3 4l3 -4`}
              fill="none"
              stroke={INK.blue}
              strokeWidth="1.5"
            />
          );
        })}
      <polyline points={line} fill="none" stroke="#6d7277" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={line} fill="none" stroke="#c9cdd1" strokeWidth="2" transform="translate(0,-1.5)" />
      {load > 0 && (
        <g>
          <line x1={loadX} x2={loadX} y1={y(position) - 14 - loadLength} y2={y(position) - 10} stroke={INK.copper} strokeWidth="4" />
          <path d={`M${loadX - 8} ${y(position) - 16}h16l-8 12z`} fill={INK.copper} />
          <circle cx={loadX} cy={y(position) - 14 - loadLength} r="6" fill="#fff" stroke={INK.copper} strokeWidth="3" />
        </g>
      )}
      <text x={x(0)} y={height - 4} fontSize="12" fill={INK.muted}>0 m</text>
      <text x={x(LENGTH)} y={height - 4} textAnchor="end" fontSize="12" fill={INK.muted}>4 m</text>
    </svg>
  );
}

function Diagram({
  width,
  title,
  unit,
  xs,
  ys,
  cursor,
}: {
  width: number;
  title: string;
  unit: string;
  xs: number[];
  ys: number[];
  cursor: number | null;
}) {
  const height = 132;
  const top = 26;
  const plot = height - top - 6;
  const max = Math.max(...ys, 0);
  const min = Math.min(...ys, 0);
  const range = max - min || 1;
  const x = (metres: number) => PAD + (metres / LENGTH) * (width - 2 * PAD);
  const y = (value: number) => top + ((max - value) / range) * plot;
  const path = xs.map((at, i) => `${x(at).toFixed(1)},${y(ys[i]).toFixed(1)}`).join("L");
  const extreme = Math.abs(max) >= Math.abs(min) ? max : min;
  const shown = cursor === null ? extreme : sample(xs, ys, cursor);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block"
      role="img"
      aria-label={`${title}. Largest value ${extreme.toFixed(1)} ${unit}.`}
    >
      <text x={PAD} y="14" fontSize="13" fill={INK.muted}>
        {title}
      </text>
      <text x={width - PAD} y="14" textAnchor="end" fontSize="13" fontWeight="600" fill={INK.text}>
        {`${cursor === null ? "Peak " : ""}${signed(shown)} ${unit}`}
      </text>
      <path d={`M${x(0)},${y(0)}L${path}L${x(LENGTH)},${y(0)}Z`} fill={INK.copper} fillOpacity="0.14" />
      <path d={`M${path}`} fill="none" stroke={INK.copper} strokeWidth="2" strokeLinejoin="round" />
      <line x1={x(0)} x2={x(LENGTH)} y1={y(0)} y2={y(0)} stroke={INK.axis} />
      {cursor !== null && (
        <>
          <line x1={x(cursor)} x2={x(cursor)} y1={top - 4} y2={height} stroke={INK.text} />
          <circle cx={x(cursor)} cy={y(shown)} r="5" fill={INK.copper} stroke="#fff" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export default function BeamSolver() {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [solved, setSolved] = useState(() => {
    // The first runs also time the browser compiling the code, so skip them.
    solveBeam(START);
    solveBeam(START);
    return solveTimed(START);
  });
  const [cursor, setCursor] = useState<number | null>(null);
  const dragging = useRef(false);
  const { input, result, ms } = solved;

  const update = (change: Partial<BeamInput>) => setSolved(solveTimed({ ...input, ...change }));

  const toMetres = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const metres = ((event.clientX - box.left - PAD) / (box.width - 2 * PAD)) * LENGTH;
    return Math.min(LENGTH, Math.max(0, metres));
  };
  const moveLoad = (event: PointerEvent<HTMLDivElement>) => update({ position: Math.round(toMetres(event) * 20) / 20 });

  return (
    <DemoLayout
      controls={
        <>
          <Options label="How it’s held" options={SUPPORTS} value={input.support} onChange={(support) => update({ support })} />
          <Slider label="Point load" min={0} max={20} step={0.5} value={input.load / 1000} format={(v) => `${v} kN`} onChange={(v) => update({ load: v * 1000 })} />
          <Slider label="Position" min={0} max={LENGTH} step={0.05} value={input.position} format={(v) => `${v.toFixed(2)} m`} onChange={(position) => update({ position })} />
          <Slider label="Load spread along the beam" min={0} max={10} step={0.5} value={input.udl / 1000} format={(v) => `${v} kN/m`} onChange={(v) => update({ udl: v * 1000 })} />
          <div className="mt-auto grid grid-cols-2 gap-4">
            <Readout
              label="Most it bends"
              value={`${Math.abs(result.maxDeflection.value * 1000).toFixed(1)} mm`}
              note={result.maxDeflection.value === 0 ? undefined : `at ${result.maxDeflection.x.toFixed(2)} m`}
            />
            <Readout label="Solved in" value={ms < 0.1 ? "<0.1 ms" : `${ms.toFixed(1)} ms`} note={`${result.x.length - 1} elements`} />
          </div>
        </>
      }
      note="A 4 m steel beam. Drag the load along it, and every move assembles the stiffness matrix and solves it again in your browser. The bend is drawn larger than life."
    >
      <div ref={ref}>
        <div
          className="cursor-ew-resize touch-pan-y select-none"
          onPointerDown={(event) => {
            dragging.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            moveLoad(event);
          }}
          onPointerMove={(event) => dragging.current && moveLoad(event)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <Beam width={width} input={input} result={result} />
        </div>
        <div
          className="mt-3 touch-pan-y space-y-2"
          onPointerMove={(event) => setCursor(toMetres(event))}
          onPointerDown={(event) => setCursor(toMetres(event))}
          onPointerLeave={() => setCursor(null)}
        >
          <Diagram width={width} title="Shear force" unit="kN" xs={result.sampleX} ys={result.shear.map((v) => v / 1000)} cursor={cursor} />
          <Diagram width={width} title="Bending moment" unit="kN·m" xs={result.sampleX} ys={result.moment.map((v) => v / 1000)} cursor={cursor} />
        </div>
      </div>
    </DemoLayout>
  );
}
