import type { ReactNode } from "react";

/** An invented town, drawn in miles with the car at 0,0. */

/** Short parallel streets in both directions, turned to sit at an angle. */
function streets(cx: number, cy: number, size: number, turn: number, gap = 0.32) {
  const a = (turn * Math.PI) / 180;
  const at = (x: number, y: number) =>
    `${(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(2)} ${(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(2)}`;
  let path = "";
  for (let offset = -size; offset <= size + 0.01; offset += gap) {
    const reach = Math.sqrt(Math.max(0, size * size * 1.15 - offset * offset));
    path += `M${at(offset, -reach)}L${at(offset, reach)}M${at(-reach, offset)}L${at(reach, offset)}`;
  }
  return path;
}

const STREETS = [
  streets(-0.2, 0.1, 1.5, 14),
  streets(2.3, 1.7, 0.9, 38),
  streets(-2.7, -1.5, 0.95, -24),
  streets(-3.2, 1.2, 0.7, 6),
  streets(3.1, -2.6, 0.8, 58),
  streets(-5.9, 0.9, 0.9, 20),
  streets(6.4, 0.6, 1, -12),
  streets(0.6, -4.3, 0.65, -8),
].join("");

const MAIN_ROADS = [
  "M-12 1.6C-8 .9-5 1.4-2.6.7S1.2-.4 3.4.4 8.5 2 12 1.1",
  "M-1.1-8C-.6-5.4-1-3.2-.3-1.4S.9 2.2.6 4.3 1.4 7 1.6 8",
  "M-7.4-8C-6-5.2-4-3.1-2.6-1.9S-.9-.6 0 0s2.2 1.7 3.6 3S7.6 6.4 9 8",
  "M10.5-8C8-6 5.6-4 3.9-3S1-1.4 0 0-1.4 1.9-2 2.6-4.6 6-6 8",
].join("");

const RING_ROAD = "M4.6-2.9C5.6-.9 5.4 1.7 4.1 3.4S.6 5.2-1.5 4.9-5 3.2-5.2.7-4.6-3.6-2.6-4.5 3.4-5.1 4.6-2.9Z";
const RIVER = "M-12-4.2C-9-3.4-7.4-4.6-5.4-3.4S-3.7-.4-1.7-.7 1.4-2.2 3-1.4 5-.2 7.2-1.6 10-3.4 12-3";

const SHAPE = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Scenery(): ReactNode {
  return (
    <>
      <path d="M-4.6 1.9q1-.8 1.8.1t-.3 1.5-1.8-.2.3-1.4ZM1.3-3.5q1.2-.6 1.7.3t-.6 1.3-1.6-.4.5-1.2ZM6 2.6q1.7-.7 2.3.6t-.9 1.8-2-.9.6-1.5ZM-8.4-2q1.3-.9 1.9.2t-.8 1.5-1.6-.6.5-1.1Z" fill="#1c3a2a" />
      <path d={RIVER} {...SHAPE} stroke="#173a55" strokeWidth={0.34} />
      <path d={STREETS} {...SHAPE} stroke="#33383e" strokeWidth={0.045} />
      <path d={MAIN_ROADS} {...SHAPE} stroke="#474d55" strokeWidth={0.11} />
      <path d={RING_ROAD} {...SHAPE} stroke="#6b5b34" strokeWidth={0.13} />
    </>
  );
}

export default function FuelMap({
  width,
  height,
  centre,
  scale,
  target,
  breakEven,
}: {
  width: number;
  height: number;
  centre: { x: number; y: number };
  scale: number;
  target: { x: number; y: number };
  /** Miles. Inside this ring the selected station is worth the drive. */
  breakEven: number;
}) {
  const ring = breakEven * scale;
  return (
    <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 bg-[#24282c]">
      <g transform={`translate(${centre.x} ${centre.y})`}>
        <g transform={`scale(${scale})`}>
          <Scenery />
        </g>
        {[1, 2, 3, 4, 5].map((mile) => (
          <circle key={mile} r={mile * scale} fill="none" stroke="#fff" strokeOpacity={0.13} />
        ))}
        {ring > 0 && (
          <>
            <circle r={ring} fill="#32d363" fillOpacity={0.12} stroke="#32d363" strokeWidth={2} strokeDasharray="6 5" />
            {ring > 70 && (
              <>
                <path id="fuel-ring" d={`M${-ring} 0A${ring} ${ring} 0 0 0 ${ring} 0`} fill="none" />
                <text className="fuel-ring-text" dy={-7}>
                  <textPath href="#fuel-ring" startOffset="50%" textAnchor="middle">
                    Worth the drive inside this ring
                  </textPath>
                </text>
              </>
            )}
          </>
        )}
        <line x2={target.x * scale} y2={target.y * scale} stroke="#fff" strokeOpacity={0.75} strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
