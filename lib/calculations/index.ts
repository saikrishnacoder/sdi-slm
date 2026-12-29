import { energyTools } from "./energyTools";
import { envelopeTools } from "./envelopeTools";
import { climateTools } from "./climateTools";
import { airTools } from "./airTools";
import { waterTools } from "./waterTools";
import { economicTools } from "./economicTools";
import { sourceTools } from "./sourceTools";
import { runCalculation, type Calculator, type Values } from "./core";
export { defaultsFor, type Calculator, type Input, type Result, type Values } from "./core";
export { solarPosition, tankStep } from "./models";
const all = [...energyTools, ...envelopeTools, ...climateTools, ...airTools, ...waterTools, ...economicTools, ...sourceTools];
const lookup = new Map(all.map(c => [c.id, c]));
export const calculators: Calculator[] = all;
export function getCalculator(id: string): Calculator | undefined {
  return lookup.get(id);
}
export function calculate(id: string, values: Values) {
  const calculator = lookup.get(id);
  if (!calculator) throw new Error("Unknown calculator: " + id);
  return runCalculation(calculator, values);
}

