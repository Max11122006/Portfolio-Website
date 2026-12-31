"use client";

import { useEffect, useState } from "react";
import { RIG, correctedModulus, mean } from "@/lib/demos/beam-rig";
import { DemoLayout, INK, Readout, Slider, useWidth } from "./controls";

const LAST = RIG.servo.length - 1;
const REST = 130;
const STEP_MS = 900;

/** The rig from the side. The bend follows the servo angle and is drawn larger than life. */
function RigDrawing({ width, angle, hidden }: { width: number; angle: number; hidden: number }) {
  const height = 168;
  const clampEnd = 74;
  const tip = width - 78;
  const span = tip - clampEnd;
  const top = 56;
  const drop = ((angle - REST) / (RIG.servo[LAST] - REST)) * 58;
  // The free length starts further left as more of the beam hides in the clamp.
  const root = clampEnd - (hidden / 30) * 34;
  const y = (x: number) => {
    const s = Math.max(0, (x - root) / (tip - root));
    return top + (drop * (3 * s * s - s ** 3)) / 2;
  };
  const points = Array.from({ length: 41 }, (_, i) => {
    const x = 22 + ((tip - 22) * i) / 40;
    return `${x.toFixed(1)},${y(x).toFixed(1)}`;
  }).join(" ");
  const armX = tip - 10;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block" aria-hidden="true">
      <line x1={clampEnd} x2={tip} y1={top} y2={top} stroke={INK.axis} strokeDasharray="4 5" />
      <polyline points={points} fill="none" stroke="#c98b3d" strokeWidth="8" strokeLinejoin="round" />
      <polyline points={points} fill="none" stroke="#eec07a" strokeWidth="2.5" transform="translate(0,-1.5)" />
      <rect x="10" y={top - 34} width={clampEnd - 10} height="68" rx="4" fill="#d8dadd" fillOpacity="0.82" stroke="#8c9095" />
      <circle cx="42" cy={top - 21} r="4.5" fill="#6d7277" />
      <circle cx="42" cy={top + 21} r="4.5" fill="#6d7277" />
      {hidden > 0 && (
        <line x1={root} x2={clampEnd} y1={top} y2={top} stroke={INK.copper} strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Servo and load cell */}
      <line x1={armX} x2={armX} y1={y(armX) - 6} y2={14} stroke="#3b3f45" strokeWidth="5" strokeLinecap="round" />
      <rect x={armX - 11} y={y(armX) - 14} width="22" height="11" rx="2" fill="#e2e4e6" stroke="#8c9095" />
      <rect x={armX - 24} y="2" width="66" height="22" rx="3" fill="#2a2a2a" />
      <text x={armX + 9} y="17" textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffbb33">
        {angle}°
      </text>
      <text x="10" y={height - 34} fontSize="13" fill={INK.muted}>
        Clamp
      </text>
      <text x={clampEnd + span / 2} y={top - 16} textAnchor="middle" fontSize="13" fill={INK.muted}>
        Brass beam, 240 mm
      </text>
      <text x={width - 4} y={height - 6} textAnchor="end" fontSize="13" fill={INK.muted}>
        Bend drawn larger than life
      </text>
    </svg>
  );
}

function StiffnessPlot({ width, shown, hidden }: { width: number; shown: number; hidden: number }) {
  const row = 28;
  const top = 34;
  const left = 74;
  const right = 52;
  const bottom = top + RIG.measuredGPa.length * row;
  const height = bottom + 42;
  const lo = 80;
  const hi = 160;
  const x = (gpa: number) => left + ((gpa - lo) / (hi - lo)) * (width - left - right);
  const values = RIG.measuredGPa.map((value) => correctedModulus(value, hidden));
  const average = mean(values);
  const { low, high } = RIG.published;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block"
      role="img"
      aria-label={`Stiffness at the five load points: ${values.map((v) => v.toFixed(0)).join(", ")} gigapascals. Published values for brass run from ${low} to ${high}.`}
    >
      <rect x={x(low)} y={top - 4} width={x(high) - x(low)} height={bottom - top + 4} fill={INK.blue} fillOpacity="0.12" />
      <text x={(x(low) + x(high)) / 2} y={top - 14} textAnchor="middle" fontSize="13" fill={INK.text}>
        Published range
      </text>
      {[80, 100, 120, 140, 160].map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} x2={x(tick)} y1={top - 4} y2={bottom} stroke={INK.grid} />
          <text x={x(tick)} y={bottom + 18} textAnchor="middle" fontSize="12" fill={INK.muted}>
            {tick}
          </text>
        </g>
      ))}
      <text x={x(120)} y={bottom + 37} textAnchor="middle" fontSize="12" fill={INK.muted}>
        Young’s modulus, GPa
      </text>
      {values.map((value, i) => {
        const cy = top + row * (i + 0.5);
        return (
          <g key={i} opacity={i <= shown ? 1 : 0}>
            <text x="0" y={cy + 4} fontSize="13" fill={INK.muted}>
              Point {i + 1}
            </text>
            {hidden > 0 && (
              <>
                <line x1={x(value)} x2={x(RIG.measuredGPa[i])} y1={cy} y2={cy} stroke={INK.axis} />
                <circle cx={x(RIG.measuredGPa[i])} cy={cy} r="4.5" fill="#fff" stroke={INK.axis} strokeWidth="1.5" />
              </>
            )}
            <circle cx={x(value)} cy={cy} r="6" fill={INK.copper} stroke="#fff" strokeWidth="2" />
            <text x={width} y={cy + 4} textAnchor="end" fontSize="13" fontWeight="600" fill={INK.text}>
              {value.toFixed(0)}
            </text>
          </g>
        );
      })}
      {shown === LAST && <line x1={x(average)} x2={x(average)} y1={top - 4} y2={bottom} stroke={INK.text} strokeWidth="1.5" />}
    </svg>
  );
}

export default function BeamRig() {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hidden, setHidden] = useState(0);
  const [step, setStep] = useState(LAST);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (step < LAST) setStep(step + 1);
      else setRunning(false);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  const average = mean(RIG.measuredGPa.map((value) => correctedModulus(value, hidden)));
  const inRange = average >= RIG.published.low && average <= RIG.published.high;

  return (
    <DemoLayout
      controls={
        <>
          <button
            type="button"
            className="portfolio-button portfolio-button-primary cursor-pointer disabled:opacity-60"
            disabled={running}
            onClick={() => {
              setStep(0);
              setRunning(true);
            }}
          >
            {running ? `Point ${step + 1} of ${LAST + 1}` : "Run the test"}
          </button>
          <Slider
            label="Beam hidden in the clamp"
            min={0}
            max={30}
            value={hidden}
            format={(value) => `${value} mm`}
            onChange={setHidden}
          />
          <div aria-live="polite" className="mt-auto">
            <Readout
              label="Average stiffness"
              value={`${average.toFixed(0)} GPa`}
              note={inRange ? "Inside the published range" : average > RIG.published.high ? "Too stiff for brass" : "Not stiff enough for brass"}
            />
          </div>
        </>
      }
      note="These are my real measurements. They all came out too stiff, probably because some of the beam was held inside the clamp. Move the slider to see how much it would take."
    >
      <div ref={ref} className="space-y-3">
        <RigDrawing width={width} angle={RIG.servo[step]} hidden={hidden} />
        <StiffnessPlot width={width} shown={step} hidden={hidden} />
      </div>
    </DemoLayout>
  );
}
