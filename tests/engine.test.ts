import { describe, expect, it } from "vitest";
import { calculators, calculate, defaultsFor, getCalculator, tankStep, type Values } from "../lib/calculations";

function result(id: string, overrides: Values = {}) {
  const calculator = getCalculator(id);
  if (!calculator) throw new Error("Missing calculator: " + id);
  return calculate(id, {...defaultsFor(calculator), ...overrides}).value;
}

describe("Eight project-brief benchmarks", () => {
  const benchmarks: [string, Values, number][] = [
    ["epi", {annual: 120000, area: 2000}, 60],
    ["wall-u", {resistance: 2.5}, 0.4],
    ["conduction", {u: 0.5, area: 100, delta: 10}, 500],
    ["rainwater-harvest", {rain: 1000, area: 500, runoff: 0.8}, 400000],
    ["cooling-tons", {capacity: 35.17}, 10],
    ["water-autonomy", {stored: 12000, critical: 3000}, 4],
    ["material-carbon", {quantity: 1000, factor: 0.8}, 800],
    ["simple-payback", {investment: 1000000, savings: 200000}, 5]
  ];
  it.each(benchmarks)("%s matches the specified numerical example", (id, inputs, expected) => {
    expect(result(id, inputs)).toBeCloseTo(expected, 9);
  });
});

describe("The entire registered inventory", () => {
  it("exposes unique stable IDs and all twelve learning modules", () => {
    expect(new Set(calculators.map(c => c.id)).size).toBe(calculators.length);
    expect(new Set(calculators.map(c => c.moduleId)).size).toBe(12);
  });
  for (const calculator of calculators) {
    it(calculator.id + " produces a reproducible documented example and rejects invalid data", () => {
      const defaults = defaultsFor(calculator);
      const first = calculate(calculator.id, defaults);
      expect(Number.isFinite(first.value)).toBe(true);
      expect(first.unit).toBe(calculator.unit);
      expect(first.steps.length).toBeGreaterThanOrEqual(3);
      expect(first).toEqual(calculate(calculator.id, defaults));
      expect(calculator.source.length).toBeGreaterThan(0);
      expect(calculator.assumptions[0]).toBeTruthy();
      for (const field of calculator.inputs) {
        const missing = {...defaults};
        delete missing[field.key];
        expect(() => calculate(calculator.id, missing)).toThrow();
        for (const bad of [NaN, Infinity, -Infinity]) {
          expect(() => calculate(calculator.id, {...defaults, [field.key]: bad})).toThrow();
        }
        const {min, max} = field;
        if (min !== undefined) expect(() => calculate(calculator.id, {...defaults, [field.key]: min - Math.max(1,Math.abs(min))})).toThrow();
        if (max !== undefined) expect(() => calculate(calculator.id, {...defaults, [field.key]: max + 1})).toThrow();
        if (field.integer) expect(() => calculate(calculator.id, {...defaults, [field.key]: field.default + 0.5})).toThrow();
      }
    });
  }
});

describe("Source examples and engineering limits", () => {
  it("matches the independent pythermalcomfort ISO 7730 reference examples", () => {
    // pythermalcomfort documentation: tdb=22/25, tr=25, vr=0.1, RH=50, met=1.4, clo=0.5.
    expect(result("pmv", {air: 25})).toBeCloseTo(0.41, 2);
    expect(result("ppd", {air: 25})).toBeCloseTo(8.5, 1);
    expect(Math.abs(result("pmv", {air: 22}))).toBeLessThan(0.015);
    expect(result("ppd", {air: 22})).toBeCloseTo(5.0, 1);
    expect(result("pmv", {speed: 0.22})).toBeCloseTo(0.17, 2);
    expect(() => result("pmv", {air: 30, rh: 95})).toThrow();
  });
  it("inverts dew point, distinguishes absolute humidity and checks domains", () => {
    const dew = result("dew-point", {air: 25, rh: 50});
    expect(dew).toBeCloseTo(13.864, 2);
    expect(result("relative-humidity", {air: 25, dew})).toBeCloseTo(50, 7);
    expect(result("humidity-ratio")).toBeCloseTo(9.881, 2);
    expect(() => result("humidity-ratio", {pressure: 1})).toThrow();
    expect(() => result("relative-humidity", {dew: 30})).toThrow();
  });
  it("uses the correct solar quadrants at the June solstice", () => {
    const site = {lat:0, lon:0, day:172, zone:0, yearDays:365};
    expect(result("solar-altitude", {...site,hour:12})).toBeCloseTo(66.55, 1);
    expect(result("solar-azimuth", {...site,hour:8})).toBeLessThan(90);
    expect(result("solar-azimuth", {...site,hour:16})).toBeGreaterThan(270);
    expect(result("solar-altitude", {...site,hour:0})).toBeLessThan(0);
    expect(() => result("solar-altitude", {...site,day:366})).toThrow();
  });
  it("conserves water when spilling, depleting and starting full", () => {
    for (const [opening,inflow,demand,capacity] of [[0,120,30,60],[30,0,100,60],[60,95,45,60]]) {
      const period=tankStep(opening,inflow,demand,capacity);
      expect(opening+inflow).toBeCloseTo(period.supplied+period.closing+period.overflow,8);
      expect(demand).toBeCloseTo(period.supplied+period.shortage,8);
      expect(period.closing).toBeLessThanOrEqual(capacity);
    }
    expect(() => tankStep(200,0,0,100)).toThrow();
    expect(result("effective-catchment")).toBe(1445);
  });
  it("keeps cash-flow signs, time basis and no-payback conditions explicit", () => {
    expect(result("npv",{rate:0})).toBe(1000000);
    expect(result("discounted-payback",{rate:0})).toBe(5);
    expect(() => result("discounted-payback",{rate:20})).toThrow();
    const irr = result("irr");
    expect(result("npv",{rate:irr})).toBeCloseTo(0,6);
    expect(result("simple-payback",{investment:0})).toBe(0);
    expect(() => result("simple-payback",{savings:0})).toThrow();
  });
  it("checks zero flow and conservation when ventilation stops", () => {
    expect(result("co2-transient",{flow:0,generation:0})).toBe(900);
    expect(result("co2-transient",{flow:0,generation:0.1,volume:100,time:1})).toBe(4500);
    expect(result("co2-transient",{time:0})).toBe(900);
    expect(result("co2-transient",{time:100})).toBeCloseTo(result("co2-steady",{flow:100}),4);
  });
  it("checks ventilation units, water reuse caps, enclosure geometry and signed balances", () => {
    expect(result("ach",{flow:669.6,volume:180})).toBeCloseTo(3.72);
    expect(result("outdoor-air")).toBe(186);
    expect(result("airflow-conversion",{flow:186})).toBeCloseTo(669.6);
    expect(result("treated-reuse",{demand:1200})).toBe(1200);
    expect(result("net-zero-energy")).toBe(-30000);
    expect(result("part-load-power")).toBe(1);
    expect(result("heat-recovery")).toBe(28);
    expect(result("radiation",{surface:25,surroundings:25})).toBe(0);
    expect(() => result("wwr",{glazing:200,gross:100})).toThrow();
    expect(() => result("evaporative-cooling",{wet:40,dry:30})).toThrow();
    expect(() => calculate("missing",{})).toThrow();
  });
});

