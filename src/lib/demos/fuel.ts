/**
 * TypeScript port of WorthItCalculator.swift from FuelTracker.
 * Prices are pence per litre and distances are miles.
 */
const LITRES_PER_GALLON = 4.54609;

export interface FuelInput {
  essoPrice: number;
  cardDiscount: number;
  altPrice: number;
  essoMiles: number;
  altMiles: number;
  mpg: number;
  litres: number;
}

export interface FuelResult {
  essoEffective: number;
  extraMiles: number;
  extraLitres: number;
  /** Pence. */
  detourCost: number;
  grossSaving: number;
  netSaving: number;
  /** Pence per litre at this station once the detour is counted. */
  effectivePrice: number;
  /** How far away the station can be before the drive cancels the saving. */
  breakEvenMiles: number;
  worthIt: boolean;
}

export function worthIt(input: FuelInput): FuelResult {
  const essoEffective = input.essoPrice - input.cardDiscount;
  const extraMiles = Math.max(0, input.altMiles - input.essoMiles);
  const litresPerExtraMile = 2 * (LITRES_PER_GALLON / input.mpg);
  const extraLitres = extraMiles * litresPerExtraMile;
  const detourCost = extraLitres * essoEffective;
  const grossSaving = (essoEffective - input.altPrice) * input.litres;
  const netSaving = grossSaving - detourCost;
  return {
    essoEffective,
    extraMiles,
    extraLitres,
    detourCost,
    grossSaving,
    netSaving,
    effectivePrice: input.altPrice + detourCost / input.litres,
    breakEvenMiles: grossSaving > 0 ? input.essoMiles + grossSaving / (litresPerExtraMile * essoEffective) : 0,
    worthIt: netSaving > 0,
  };
}

/** The app's map colours: within 1p of the best price is green, within 3p amber. */
export function pinTone(effectivePrice: number, best: number): "green" | "amber" | "red" {
  const gap = effectivePrice - best;
  return gap <= 1 ? "green" : gap <= 3 ? "amber" : "red";
}
