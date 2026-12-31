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
  worthIt: boolean;
}

export function worthIt(input: FuelInput): FuelResult {
  const essoEffective = input.essoPrice - input.cardDiscount;
  const extraMiles = Math.max(0, input.altMiles - input.essoMiles);
  const extraLitres = extraMiles * 2 * (LITRES_PER_GALLON / input.mpg);
  const detourCost = extraLitres * essoEffective;
  const grossSaving = (essoEffective - input.altPrice) * input.litres;
  const netSaving = grossSaving - detourCost;
  return { essoEffective, extraMiles, extraLitres, detourCost, grossSaving, netSaving, worthIt: netSaving > 0 };
}
