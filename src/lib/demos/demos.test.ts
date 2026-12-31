import test from "node:test";
import assert from "node:assert/strict";
import { solveBeam } from "./beam.ts";
import { RIG, correctedModulus, mean } from "./beam-rig.ts";
import { pinTone, worthIt } from "./fuel.ts";
import { bestSlots } from "./meetup.ts";

const near = (actual: number, expected: number, tolerance = 1e-6) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.abs(expected) * tolerance + 1e-12,
    `${actual} is not close to ${expected}`
  );

const L = 2, EI = 5000, P = 1000, w = 800;
const base = { length: L, EI, load: 0, position: L / 2, udl: 0 };
const extreme = (values: number[]) => values.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a));

test("beam: simply supported, central point load", () => {
  const r = solveBeam({ ...base, support: "simply", load: P });
  near(r.maxDeflection.value, (P * L ** 3) / (48 * EI));
  near(extreme(r.moment), (P * L) / 4);
  near(r.shear[0], P / 2);
});

test("beam: simply supported, uniform load", () => {
  const r = solveBeam({ ...base, support: "simply", udl: w });
  near(r.maxDeflection.value, (5 * w * L ** 4) / (384 * EI));
  near(extreme(r.moment), (w * L * L) / 8);
});

test("beam: cantilever, tip load", () => {
  const r = solveBeam({ ...base, support: "cantilever", load: P, position: L });
  near(r.maxDeflection.value, (P * L ** 3) / (3 * EI));
  near(r.moment[0], -P * L);
  near(r.shear[0], P);
});

test("beam: fixed at both ends, central point load", () => {
  const r = solveBeam({ ...base, support: "fixed", load: P });
  near(r.maxDeflection.value, (P * L ** 3) / (192 * EI));
  near(r.moment[0], (-P * L) / 8);
});

test("beam: propped cantilever, uniform load", () => {
  const r = solveBeam({ ...base, support: "propped", udl: w });
  near(r.moment[0], (-w * L * L) / 8);
  near(r.shear.at(-1)!, (-3 * w * L) / 8);
});

test("beam: a load between mesh nodes is placed exactly", () => {
  const a = 0.7313, b = L - a;
  const r = solveBeam({ ...base, support: "simply", load: P, position: a });
  near(extreme(r.moment), (P * a * b) / L);
});

test("rig: 11 to 26 mm of hidden clamp length spans the published range", () => {
  near(mean(RIG.measuredGPa), 143.6);
  near(correctedModulus(144, 11), 125, 0.005);
  near(correctedModulus(144, 26), 102, 0.005);
});

test("fuel: matches the worked formula in the FuelTracker README", () => {
  const r = worthIt({ essoPrice: 145, cardDiscount: 10, altPrice: 130, essoMiles: 1, altMiles: 3, mpg: 35, litres: 25 });
  assert.equal(r.essoEffective, 135);
  near(r.extraLitres, 2 * 2 * (4.54609 / 35));
  near(r.grossSaving, 125);
  near(r.netSaving, 125 - r.extraLitres * 135);
  assert.equal(r.worthIt, true);
});

test("fuel: a nearer station never costs a detour", () => {
  const r = worthIt({ essoPrice: 145, cardDiscount: 10, altPrice: 136, essoMiles: 3, altMiles: 1, mpg: 35, litres: 25 });
  assert.equal(r.detourCost, 0);
  assert.equal(r.worthIt, false);
});

test("fuel: the saving runs out exactly at the break-even distance", () => {
  const input = { essoPrice: 145.9, cardDiscount: 10, altPrice: 131.9, essoMiles: 1.2, altMiles: 3, mpg: 35, litres: 25 };
  const { breakEvenMiles, essoEffective } = worthIt(input);
  const there = worthIt({ ...input, altMiles: breakEvenMiles });
  assert.ok(Math.abs(there.netSaving) < 1e-9);
  near(there.effectivePrice, essoEffective);
  assert.equal(worthIt({ ...input, altPrice: 140 }).breakEvenMiles, 0);
});

test("fuel: pins use the app's 1p and 3p thresholds", () => {
  assert.deepEqual([134, 135, 137, 137.1].map((price) => pinTone(price, 134)), ["green", "green", "amber", "red"]);
});

test("meet-up finder: agrees with the smoke test in the Friendly repo", () => {
  const h = (time: string) => { const [a, b] = time.split(":").map(Number); return a * 60 + b; };
  const slots = bestSlots([
    { person: "alice", day: 1, start: h("14:00"), end: h("16:00") },
    { person: "bob", day: 1, start: h("13:00"), end: h("17:00") },
    { person: "alice", day: 2, start: h("09:00"), end: h("12:00") },
    { person: "bob", day: 2, start: h("10:00"), end: h("11:00") },
    { person: "carol", day: 2, start: h("10:00"), end: h("13:00") },
  ]);
  assert.deepEqual([slots[0].day, slots[0].start, slots[0].people.length, slots[0].score], [1, h("14:00"), 2, 240]);
  assert.deepEqual([slots[1].day, slots[1].people.length, slots[1].score], [2, 3, 180]);
});
