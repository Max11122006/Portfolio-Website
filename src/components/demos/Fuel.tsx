"use client";

import { useState } from "react";
import FlapText from "@/components/board/FlapText";
import { worthIt } from "@/lib/demos/fuel";
import type { FuelInput } from "@/lib/demos/fuel";
import { DemoLayout, INK, Slider } from "./controls";

const START: FuelInput = { essoPrice: 145.9, cardDiscount: 10, altPrice: 131.9, essoMiles: 1, altMiles: 3, mpg: 35, litres: 25 };
const LITRES_PER_GALLON = 4.54609;

const money = (pence: number) => {
  const rounded = Math.round(Math.abs(pence));
  return rounded < 100 ? `${rounded}p` : `£${(rounded / 100).toFixed(2)}`;
};
const pence = (value: number) => `${value.toFixed(1)}p`;
const miles = (value: number) => `${value} ${value === 1 ? "mile" : "miles"}`;

function Bar({ label, value, largest, color }: { label: string; value: number; largest: number; color: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5 text-sm">
      <p className="text-muted">{label}</p>
      <p className="font-semibold tabular-nums">{value < 0 ? `−${money(value)}` : money(value)}</p>
      <div className="col-span-2 h-3 rounded-r bg-surface-alt">
        <div
          className="h-full rounded-r transition-[width] duration-200"
          style={{ width: `${largest > 0 ? (Math.max(0, value) / largest) * 100 : 0}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default function Fuel() {
  const [input, setInput] = useState(START);
  const set = (key: keyof FuelInput) => (value: number) => setInput((current) => ({ ...current, [key]: value }));
  const result = worthIt(input);
  const saving = Math.round(result.netSaving);
  const winner = saving > 0 ? "Drive to the other" : "Stay with Esso";
  const breakEven = result.grossSaving / (2 * (LITRES_PER_GALLON / input.mpg) * result.essoEffective);
  const largest = Math.max(result.grossSaving, result.detourCost, 1);

  return (
    <DemoLayout
      controls={
        <>
          <Slider label="Esso price per litre" min={120} max={170} step={0.1} value={input.essoPrice} format={pence} onChange={set("essoPrice")} />
          <Slider label="Fuel card discount" min={0} max={15} step={0.5} value={input.cardDiscount} format={pence} onChange={set("cardDiscount")} />
          <Slider label="Other station’s price" min={120} max={170} step={0.1} value={input.altPrice} format={pence} onChange={set("altPrice")} />
          <Slider label="Distance to Esso" min={0} max={10} step={0.5} value={input.essoMiles} format={miles} onChange={set("essoMiles")} />
          <Slider label="Distance to the other" min={0} max={10} step={0.5} value={input.altMiles} format={miles} onChange={set("altMiles")} />
          <Slider label="Litres to fill" min={5} max={50} value={input.litres} format={(v) => `${v} L`} onChange={set("litres")} />
          <Slider label="Your car" min={15} max={70} value={input.mpg} format={(v) => `${v} mpg`} onChange={set("mpg")} />
        </>
      }
      note="Example prices, not live ones. The formula is the one in the app: the saving at the pump, minus the extra fuel burned driving there and back."
    >
      <div className="flex h-full flex-col gap-6">
        <div className="board px-3 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center justify-between">
            <FlapText text="Esso + card" length={12} tone="grey" max="24px" inset="34px" across={18} />
            <FlapText text={result.essoEffective.toFixed(1)} length={5} align="right" tone={saving > 0 ? "white" : "green"} max="24px" inset="34px" across={18} />
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <FlapText text="Other" length={12} tone="grey" max="24px" inset="34px" across={18} />
            <FlapText text={input.altPrice.toFixed(1)} length={5} align="right" tone={saving > 0 ? "green" : "white"} max="24px" inset="34px" across={18} />
          </div>
          <div className="mt-4 border-t border-white/15 pt-4">
            <FlapText text={winner} length={18} tone="amber" max="24px" inset="34px" />
          </div>
        </div>
        <p aria-live="polite" className="text-pretty text-xl font-semibold leading-snug tracking-tight">
          {saving > 0
            ? `The drive is worth it. You’d keep ${money(saving)}.`
            : saving === 0
              ? "It comes out even, so take the shorter drive."
              : `Not worth the drive. You’d lose ${money(saving)}.`}
        </p>
        <div className="space-y-4">
          <Bar label="Saved at the pump" value={result.grossSaving} largest={largest} color={INK.copper} />
          <Bar label="Spent on the extra driving" value={result.detourCost} largest={largest} color={INK.blue} />
        </div>
        <p className="mt-auto leading-relaxed text-muted">
          {result.grossSaving > 0
            ? `At these prices, the other station is worth it up to ${breakEven.toFixed(1)} miles further than Esso.`
            : "Esso is already the cheaper pump here, so no distance makes the other one worth it."}
        </p>
      </div>
    </DemoLayout>
  );
}
