"use client";

import { useState } from "react";
import type { PointerEvent } from "react";
import { STORM_DATA } from "@/lib/demos/storm-data";
import { DemoLayout, INK, Options, Readout, Slider, useWidth } from "./controls";

const HOURS = STORM_DATA.pressure.length;
const LEFT = 42;
const RIGHT = 10;
const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const hourLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const dateAt = (hour: number) => new Date((STORM_DATA.start + hour * 3600) * 1000);

function Panel({
  width,
  title,
  unit,
  values,
  low,
  high,
  ticks,
  limit,
  limitLabel,
  cursor,
}: {
  width: number;
  title: string;
  unit: string;
  values: readonly number[];
  low: number;
  high: number;
  ticks: number[];
  limit: number;
  limitLabel: string;
  cursor: number | null;
}) {
  const top = 26;
  const plot = 108;
  const height = top + plot + 8;
  const x = (hour: number) => LEFT + (hour / (HOURS - 1)) * (width - LEFT - RIGHT);
  const y = (value: number) => top + ((high - value) / (high - low)) * plot;
  const path = values.map((value, hour) => `${x(hour).toFixed(1)},${y(value).toFixed(1)}`).join("L");
  const limitY = Math.min(top + plot, Math.max(top, y(limit)));

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block"
      role="img"
      aria-label={`${title} for 720 hours, from ${Math.min(...values)} to ${Math.max(...values)} ${unit}.`}
    >
      <text x="0" y="13" fontSize="13" fill={INK.muted}>
        {title}, {unit}
      </text>
      <text x={width - RIGHT} y="13" textAnchor="end" fontSize="13" fontWeight="600" fill={INK.text}>
        {cursor === null ? limitLabel : `${values[cursor]} ${unit}`}
      </text>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={LEFT} x2={width - RIGHT} y1={y(tick)} y2={y(tick)} stroke={INK.grid} />
          <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" fontSize="12" fill={INK.muted}>
            {tick}
          </text>
        </g>
      ))}
      <path d={`M${path}`} fill="none" stroke={INK.copper} strokeWidth="1.75" strokeLinejoin="round" />
      <line x1={LEFT} x2={width - RIGHT} y1={limitY} y2={limitY} stroke={INK.text} strokeWidth="1.5" strokeDasharray="6 4" />
      {STORM_DATA.heavy.map((hour) => (
        <circle key={hour} cx={x(hour)} cy={y(values[hour])} r="5.5" fill={INK.blue} stroke="#fff" strokeWidth="2" />
      ))}
      {cursor !== null && (
        <>
          <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={top + plot} stroke={INK.text} />
          <circle cx={x(cursor)} cy={y(values[cursor])} r="4" fill={INK.copper} stroke="#fff" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

export default function Storm() {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [pressure, setPressure] = useState(1000);
  const [humidity, setHumidity] = useState(100);
  const [rule, setRule] = useState<"either" | "both">("either");
  const [cursor, setCursor] = useState<number | null>(null);

  const warns = STORM_DATA.pressure.map((value, hour) => {
    const low = value < pressure;
    const damp = STORM_DATA.humidity[hour] > humidity;
    return rule === "either" ? low || damp : low && damp;
  });
  const warned = warns.filter(Boolean).length;
  const caught = STORM_DATA.heavy.filter((hour) => warns[hour]).length;
  const x = (hour: number) => LEFT + (hour / (HOURS - 1)) * (width - LEFT - RIGHT);
  const stretches: [number, number][] = [];
  warns.forEach((on, hour) => {
    if (!on) return;
    const previous = stretches.at(-1);
    if (previous && previous[1] === hour) previous[1] = hour + 1;
    else stretches.push([hour, hour + 1]);
  });
  const days = Array.from({ length: Math.ceil(HOURS / 24) }, (_, i) => i * 24).filter((_, i) => i % (width < 480 ? 10 : 5) === 0);

  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left - LEFT) / (box.width - LEFT - RIGHT);
    setCursor(Math.round(Math.min(1, Math.max(0, share)) * (HOURS - 1)));
  };

  return (
    <DemoLayout
      controls={
        <>
          <Slider label="Warn if pressure is below" min={995} max={1015} value={pressure} format={(v) => `${v} hPa`} onChange={setPressure} />
          <Slider label="Warn if humidity is above" min={70} max={100} value={humidity} format={(v) => `${v}%`} onChange={setHumidity} />
          <Options
            label="Warn when"
            options={[
              { value: "either", label: "Either is true" },
              { value: "both", label: "Both are true" },
            ]}
            value={rule}
            onChange={setRule}
          />
          <div aria-live="polite" className="mt-auto grid grid-cols-2 gap-4">
            <Readout label="Heavy rain caught" value={`${caught} of 4`} />
            <Readout label="Hours of warnings" value={String(warned)} note={`out of ${HOURS}`} />
          </div>
        </>
      }
      note="It starts on the app’s own limit of 1000 hPa, which catches nothing. Try to catch all four hours without warning all month. Weather data provided by OpenWeather."
    >
      <div ref={ref} className="touch-pan-y" onPointerMove={track} onPointerDown={track} onPointerLeave={() => setCursor(null)}>
        <Panel
          width={width}
          title="Pressure"
          unit="hPa"
          values={STORM_DATA.pressure}
          low={995}
          high={1025}
          ticks={[1000, 1010, 1020]}
          limit={pressure}
          limitLabel={`Limit ${pressure}`}
          cursor={cursor}
        />
        <Panel
          width={width}
          title="Humidity"
          unit="%"
          values={STORM_DATA.humidity}
          low={20}
          high={100}
          ticks={[25, 50, 75, 100]}
          limit={humidity}
          limitLabel={`Limit ${humidity}%`}
          cursor={cursor}
        />
        <svg width={width} height="58" viewBox={`0 0 ${width} 58`} className="block" aria-hidden="true">
          <text x="0" y="17" fontSize="12" fill={INK.muted}>
            Warns
          </text>
          <rect x={LEFT} y="6" width={width - LEFT - RIGHT} height="14" rx="2" fill="#efede6" />
          {stretches.map(([from, to]) => (
            <rect key={from} x={x(from)} y="6" width={Math.max(1.5, x(to) - x(from))} height="14" fill="#d98a00" />
          ))}
          {STORM_DATA.heavy.map((hour) => (
            <path key={hour} d={`M${x(hour) - 5} 30l5 -8l5 8z`} fill={INK.blue} />
          ))}
          {days.map((hour) => (
            <text key={hour} x={x(hour)} y="50" textAnchor={hour === 0 ? "start" : "middle"} fontSize="12" fill={INK.muted}>
              {dayLabel.format(dateAt(hour))}
            </text>
          ))}
        </svg>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-[#2f6fb5]" /> Hour with heavy rain
          </span>
          <span className="tabular-nums">{cursor === null ? "Move over the chart to read an hour" : hourLabel.format(dateAt(cursor))}</span>
        </div>
      </div>
    </DemoLayout>
  );
}
