export type Values = Record<string, number>;
export interface Input {
  key: string;
  label: string;
  unit: string;
  default: number;
  min?: number;
  max?: number;
  integer?: boolean;
  description?: string;
}
export interface Calculator {
  id: string;
  name: string;
  category: string;
  moduleId: string;
  description: string;
  formula: string;
  unit: string;
  inputs: Input[];
  assumptions: string[];
  limitations: string[];
  source: string;
}

export interface Result {
  value: number;
  unit: string;
  steps: string[];
  interpretation: string;
}
export type Calculation = Calculator & { run: (v: Values) => number };
export const names: Record<string, [string, string]> = {
  energy: ["Energy performance", "Energy Performance Complete Guide"],
  "heat-transfer": ["Heat transfer & envelope", "Heat Transfer Study Guide"],
  "passive-design": ["Passive design", "Passive Design Complete Guide"],
  "thermal-comfort": ["Thermal comfort", "Thermal Comfort Complete Study Guide"],
  "operative-temperature": ["Thermal comfort", "Thermal Comfort Complete Study Guide · Indian Model for Adaptive Comfort"],
  "indoor-air-quality": ["Indoor air quality", "Thermal Comfort Complete Study Guide · Fresh air and ventilation"],
  "hvac-design": ["HVAC design", "HVAC Complete Study Guide"],
  "mechanical-hvac": ["Mechanical HVAC", "Mechanical HVAC Integrated Study Guide Part 11"],
  water: ["Water sufficiency", "Water Sufficiency Module Notes"],
  resilience: ["Building resilience", "Resilience Study Guide"],
  cost: ["Cost & affordability", "Cost and Affordability Study Guide"],
  "embodied-carbon": ["Embodied carbon", "Embodied Carbon Study Guide"]
};
export const input = (key: string, label: string, unit: string, value: number, min = 0, max?: number): Input => ({
  key, label, unit, default: value, min, max
});
export const pos = (key: string, label: string, unit: string, value: number) => input(key, label, unit, value, Number.MIN_VALUE);
export const percent = (key: string, label: string, value: number) => input(key, label, "%", value, 0, 100);
export const fraction = (key: string, label: string, value: number) => input(key, label, "0–1", value, 0, 1);
export const count = (key: string, label: string, unit: string, value: number, min = 0, max?: number): Input => ({
  ...input(key, label, unit, value, min, max), integer: true
});
export const temp = (key: string, label: string, value: number) => input(key, label, "°C", value, -273.14);
export function requireValue(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}
export function share(part: number, total: number) {
  requireValue(part <= total, "The part cannot exceed the whole.");
  return 100 * part / total;
}
export function definition(moduleId: string) {
  return (id: string, name: string, description: string, unit: string, formula: string, inputs: Input[],
    run: (v: Values) => number, assumptions: string, limitations: string, source?: string): Calculation => ({
    id, name, moduleId, category: names[moduleId][0], description, formula, unit, inputs, run,
    assumptions: [assumptions], limitations: [limitations], source: source ?? names[moduleId][1]
  });
}
export function defaultsFor(calculator: Calculator): Values {
  return Object.fromEntries(calculator.inputs.map(field => [field.key, field.default]));
}
export function validateInputs(inputs: Input[], v: Values) {
  for (const field of inputs) {
    const value = v[field.key];
    requireValue(Number.isFinite(value), "Enter a finite number for " + field.label + ".");
    if (field.min !== undefined && value < field.min) {
      throw new Error(field.label + (field.min === Number.MIN_VALUE ? " must be positive." : " must be at least " + field.min + "."));
    }
    if (field.max !== undefined && value > field.max) throw new Error(field.label + " must be at most " + field.max + ".");
    if (field.integer) requireValue(Number.isSafeInteger(value), field.label + " must be a whole number.");
  }
}
export const format = (value: number) => new Intl.NumberFormat("en-IN", {maximumSignificantDigits: 7}).format(value);
export function runCalculation(calc: Calculation, v: Values): Result {
  validateInputs(calc.inputs, v);
  const value = calc.run(v);
  requireValue(Number.isFinite(value), "The result exceeds the supported numerical range. Check inputs and denominators.");
  const substitutions = Object.fromEntries(calc.inputs.map(i => [i.key, format(v[i.key])]));
  const expression = calc.formula.includes("=") ? calc.formula.slice(calc.formula.indexOf("=") + 1).trim() : calc.formula;
  const numeric = expression.replace(/\b[a-z][A-Za-z0-9]*\b/g, key => substitutions[key] ?? key);
  const steps = [
    calc.inputs.map(i => i.label + " = " + format(v[i.key]) + " " + i.unit).join(" · "),
    calc.formula, ...(numeric !== expression ? [numeric] : []),
    format(value) + " " + calc.unit
  ];
  return { value, unit: calc.unit, steps, interpretation: calc.description + " The result is " + format(value) + " " + calc.unit + " for the entered inputs." };
}

