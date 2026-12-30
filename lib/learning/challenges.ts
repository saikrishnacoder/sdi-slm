import { calculate } from '@/lib/calculations';

type Option = readonly [label: string, value: number];
type Decision = { label: string; options: readonly [Option, Option, Option] };
type Figure = 'solar' | 'section' | 'shade' | 'room' | 'tank' | 'chart';
export type Reading = { label: string; value: number; unit: string };
type Evaluation = { result: number; readings: Reading[] };
export type Challenge = {
  title: string;
  context: string;
  target: string;
  measure: string;
  unit: string;
  bound: { min?: number; max?: number };
  decisions: readonly [Decision, Decision];
  figure: Figure;
  hint: string;
  lesson: string;
  assumption: string;
  evaluate: (a: number, b: number) => Evaluation;
};


const calc = (id: string, values: Record<string, number>) => calculate(id, values).value;
const reading = (label: string, value: number, unit: string): Reading => ({ label, value, unit });
const decision = (label: string, ...options: [Option, Option, Option]): Decision => ({ label, options });

export const challenges: Record<string, Challenge> = {
  energy: {
    title: 'Balance an office on rooftop solar',
    context: 'A 2,000 m² office has 600 m² of usable roof. Choose its annual energy budget and how much PV to install.',
    target: 'Generate at least as much electricity as the office uses over a year.',
    measure: 'Annual energy balance', unit: 'kWh/year', bound: { min: 0 }, figure: 'solar',
    decisions: [
      decision('Demand strategy', ['Base design · 100 kWh/m²/yr', 100], ['Efficient design · 60 kWh/m²/yr', 60], ['Deep savings · 45 kWh/m²/yr', 45]),
      decision('PV array', ['Half roof · 30 kWp', 30], ['Three-quarter roof · 45 kWp', 45], ['Full roof · 60 kWp', 60]),
    ],
    hint: 'First find the generation ceiling of the roof. Divide it by 2,000 m² to find the energy budget it can support.',
    lesson: 'A limited roof creates a limit on building demand. Compare both annual totals within the same site boundary.',
    assumption: 'Course example: 10 m²/kWp and 1,500 kWh/kWp per year. Annual balance does not establish outage autonomy.',
    evaluate(intensity, capacity) {
      const annual = calc('annual-from-epi', { intensity, area: 2000 });
      const generation = calc('pv-generation', { capacity, yieldPerKw: 1500 });
      return { result: calc('net-zero-energy', { generation, annual }), readings: [reading('Building uses', annual, 'kWh/year'), reading('Roof generates', generation, 'kWh/year')] };
    },
  },
  'heat-transfer': {
    title: 'Keep afternoon heat out of a room',
    context: 'Outside air is 47 °C and the room is 27 °C. Choose an illustrative wall assembly and the area exposed to the outside.',
    target: 'Limit steady conductive gain to 250 W or less.', measure: 'Wall heat gain', unit: 'W', bound: { max: 250 }, figure: 'section',
    decisions: [
      decision('Wall assembly', ['Plastered brick · U 2.6', 2.6], ['AAC · U 0.8', 0.8], ['Insulated brick · U 0.5', 0.5]),
      decision('Exposed wall', ['20 m²', 20], ['15 m²', 15], ['10 m²', 10]),
    ],
    hint: 'Compare the product of U-value and exposed area. Both multiply the same 20 K temperature difference.',
    lesson: 'A better assembly and less exposed area both reduce conduction. Compare assemblies at equal area to isolate material performance.',
    assumption: 'Illustrative assembly U-values in W/(m²·K) from the heat-transfer notes. The room has other heat gains.',
    evaluate(u, area) { return { result: calc('conduction', { u, area, delta: 20 }), readings: [reading('Transmittance', u, 'W/(m²·K)'), reading('Exposed area', area, 'm²')] }; },
  },
  'passive-design': {
    title: 'Shade the full window at the design hour',
    context: 'The façade sees a vertical solar profile angle of 55°. Choose a window height and a horizontal overhang at its head.',
    target: 'Shade the entire window height at this sun position.', measure: 'Window height shaded', unit: '%', bound: { min: 100 }, figure: 'shade',
    decisions: [decision('Window height', ['Tall · 2.2 m', 2.2], ['Standard · 2.0 m', 2], ['Short · 1.6 m', 1.6]), decision('Overhang depth', ['0.65 m', 0.65], ['1.15 m', 1.15], ['1.50 m', 1.5])],
    hint: 'Divide the window height by tan(55°). That is the minimum projection for full shade in this section.',
    lesson: 'A deeper projection casts a longer shadow down the opening. Shading just part of the window can still leave direct sun at the sill.',
    assumption: 'Two-dimensional section, no gap above the window and no side penetration. This is a single sun position.',
    evaluate(height, depth) { const required = calc('overhang', { height, profile: 55 }); return { result: 100 * Math.min(1, depth / required), readings: [reading('Required depth', required, 'm'), reading('Chosen depth', depth, 'm')] }; },
  },
  'thermal-comfort': {
    title: 'Test comfort at a workstation',
    context: 'The air stays at 25 °C. Compare clothing choices and the radiant environment around a seated worker.',
    target: 'Find a combination with predicted dissatisfaction at or below 10%.', measure: 'Predicted dissatisfied', unit: '%', bound: { max: 10 }, figure: 'room',
    decisions: [decision('Clothing insulation', ['Light · 0.4 clo', 0.4], ['Office wear · 0.7 clo', 0.7], ['Warm layers · 1.0 clo', 1]), decision('Mean radiant temperature', ['Warm surfaces · 29 °C', 29], ['Neutral surfaces · 25 °C', 25], ['Cool surfaces · 23 °C', 23])],
    hint: 'Try changing clothing at the same surface temperature. Both excessive warmth and excessive coolness can increase dissatisfaction.',
    lesson: 'Air temperature alone cannot predict comfort. PPD estimates the dissatisfied fraction for a group under the model assumptions.',
    assumption: 'Illustrative exercise target. Air speed 0.1 m/s, RH 50%, activity 1.2 met. This is not a compliance assessment.',
    evaluate(clo, mrt) { const inputs = { air: 25, mrt, speed: 0.1, rh: 50, met: 1.2, clo }; return { result: calc('ppd', inputs), readings: [reading('PMV sensation', calc('pmv', inputs), 'vote'), reading('Air temperature', 25, '°C')] }; },
  },
  'operative-temperature': {
    title: 'Find a comfortable desk away from hot glass',
    context: 'Choose an air setpoint and the radiant environment around the desk. The client wants an illustrative operative temperature band.',
    target: 'Keep operative temperature between 25 and 26.5 °C.', measure: 'Operative temperature', unit: '°C', bound: { min: 25, max: 26.5 }, figure: 'room',
    decisions: [decision('Air temperature', ['28 °C', 28], ['27 °C', 27], ['26 °C', 26]), decision('Mean radiant temperature', ['Sunlit glass · 30 °C', 30], ['Shaded surfaces · 26 °C', 26], ['Cooled surfaces · 24 °C', 24])],
    hint: 'With equal heat-transfer coefficients, air and radiant temperature carry equal weight. Test whether surface cooling can replace a colder air setpoint.',
    lesson: 'Two designs with different air temperatures can give the same operative temperature at the desk.',
    assumption: 'Convective and radiative coefficients are both 4 W/(m²·K). The band is an exercise target.',
    evaluate(air, mrt) { return { result: calc('operative-temperature', { air, mrt, hc: 4, hr: 4 }), readings: [reading('Air at desk', air, '°C'), reading('Radiant environment', mrt, '°C')] }; },
  },
  'indoor-air-quality': {
    title: 'Match fresh air to the next group session',
    context: 'A 60 m² room can host different group sizes. Select a booking and an outdoor-air supply setting.',
    target: 'Supply at least the calculated breathing-zone outdoor airflow.', measure: 'Airflow above requirement', unit: 'L/s', bound: { min: 0 }, figure: 'room',
    decisions: [decision('Group size', ['15 people', 15], ['24 people', 24], ['36 people', 36]), decision('Outdoor-air setting', ['95 L/s', 95], ['150 L/s', 150], ['220 L/s', 220])],
    hint: 'The 60 m² room contributes 36 L/s to the requirement even before adding the people component.',
    lesson: 'Compare actual outdoor airflow with both the person-based and floor-area-based requirement. Recirculated air is a different quantity.',
    assumption: 'Illustrative rates of 5 L/s per person and 0.6 L/s per m². Distribution effectiveness is excluded.',
    evaluate(people, supply) { const needed = calc('outdoor-air', { people, area: 60, personRate: 5, areaRate: 0.6 }); return { result: supply - needed, readings: [reading('Required outdoors', needed, 'L/s'), reading('Supplied outdoors', supply, 'L/s')] }; },
  },
  'hvac-design': {
    title: 'Keep the design-hour coil load under budget',
    context: 'For a 500 m² wall and 500 m² of floor, improve the wall and lighting before sizing the coil.',
    target: 'Hold the coincident cooling load at or below 30 kW.', measure: 'Total cooling load', unit: 'kW', bound: { max: 30 }, figure: 'section',
    decisions: [decision('Wall transmittance', ['U 2.6', 2.6], ['U 0.8', 0.8], ['U 0.5', 0.5]), decision('Installed lighting', ['14 W/m²', 14], ['9 W/m²', 9], ['5 W/m²', 5])],
    hint: 'Add wall conduction and lighting to the fixed loads. Compare reductions in kW to see which change helps more.',
    lesson: 'Count simultaneous sensible and latent loads. A smaller peak can permit smaller equipment once actual performance is verified.',
    assumption: 'Illustrative design hour: ΔT 12 K, other sensible loads 16 kW, latent loads 5 kW. All lighting heat enters the zone.',
    evaluate(u, density) { const wall = calc('conduction', { u, area: 500, delta: 12 }) / 1000, lights = density * 500 / 1000; return { result: calc('total-cooling-load', { sensible: wall + lights + 16, latent: 5 }), readings: [reading('Wall conduction', wall, 'kW'), reading('Lighting gain', lights, 'kW')] }; },
  },
  'mechanical-hvac': {
    title: 'Compare cooling plants at the same output',
    context: 'Each plant supplies 30 kW of cooling for 2,000 equivalent hours. Compare compressor efficiency and auxiliary power.',
    target: 'Use at most 16,500 kWh of electricity during the period.', measure: 'Plant electricity', unit: 'kWh', bound: { max: 16500 }, figure: 'chart',
    decisions: [decision('Cooling COP', ['COP 3', 3], ['COP 4', 4], ['COP 5', 5]), decision('Fans and pumps', ['2 kW', 2], ['1 kW', 1], ['0.4 kW', 0.4])],
    hint: 'Divide useful cooling by COP, add the auxiliary kW, then multiply the combined power by operating hours.',
    lesson: 'An efficient compressor can still miss a whole-plant target when fans and pumps consume enough power.',
    assumption: 'Constant equivalent operating conditions. The exercise excludes detailed part-load curves.',
    evaluate(cop, auxiliary) { return { result: calc('hvac-electricity', { capacity: 30, hours: 2000, cop, auxiliary }), readings: [reading('Compressor electricity', 30 / cop * 2000, 'kWh'), reading('Auxiliary electricity', auxiliary * 2000, 'kWh')] }; },
  },
  water: {
    title: 'Capture enough water from one storm',
    context: 'A 70 mm storm falls on a roof with a runoff coefficient of 0.8. Choose the connected roof area and an initially empty tank.',
    target: 'Retain at least 24,000 litres after the storm.', measure: 'Water retained', unit: 'L', bound: { min: 24000 }, figure: 'tank',
    decisions: [decision('Connected roof', ['300 m²', 300], ['450 m²', 450], ['600 m²', 600]), decision('Tank capacity', ['10,000 L', 10000], ['20,000 L', 20000], ['30,000 L', 30000])],
    hint: 'Check two limits. The roof must collect enough, and the tank must have room for what the roof collects.',
    lesson: 'A larger roof can increase overflow without increasing stored water. Compare yield with available storage.',
    assumption: 'Illustrative single event with no withdrawals or conveyance losses. Seasonal sizing needs a time series.',
    evaluate(area, tank) { const yieldL = calc('rainwater-harvest', { area, runoff: .8, rain: 70 }); return { result: Math.min(yieldL, tank), readings: [reading('Runoff inflow', yieldL, 'L'), reading('Overflow', Math.max(0, yieldL - tank), 'L')] }; },
  },
  resilience: {
    title: 'Keep critical services running through an outage',
    context: 'The mains water supply is unavailable. Select usable storage and a daily ration for the critical functions.',
    target: 'Keep critical services supplied for at least four days.', measure: 'Water autonomy', unit: 'days', bound: { min: 4 }, figure: 'tank',
    decisions: [decision('Usable stored water', ['8,000 L', 8000], ['12,000 L', 12000], ['16,000 L', 16000]), decision('Critical daily use', ['4,000 L/day', 4000], ['3,000 L/day', 3000], ['2,500 L/day', 2500])],
    hint: 'Multiply the selected daily use by the required number of days, then compare it with usable storage.',
    lesson: 'Demand reduction can extend autonomy without adding storage. Critical needs still have to be met.',
    assumption: 'No replenishment during the outage. Daily critical service levels are illustrative.',
    evaluate(stored, critical) { return { result: calc('water-autonomy', { stored, critical }), readings: [reading('Usable storage', stored, 'L'), reading('Critical daily use', critical, 'L/day')] }; },
  },
  cost: {
    title: 'Test whether an upgrade recovers its cost',
    context: 'Three upgrade packages have different upfront costs and forecast savings. Choose a package and test what fraction of its savings materialises.',
    target: 'Recover the incremental investment within 5.5 years.', measure: 'Simple payback', unit: 'years', bound: { max: 5.5 }, figure: 'chart',
    decisions: [decision('Upgrade package', ['A · ₹10 lakh', 0], ['B · ₹15 lakh', 1], ['C · ₹22 lakh', 2]), decision('Savings achieved', ['70% of forecast', .7], ['85% of forecast', .85], ['100% of forecast', 1])],
    hint: 'The largest project need not have the shortest payback. Compare incremental investment with achievable annual savings.',
    lesson: 'Savings assumptions can reverse an investment decision. A payback screen is only one part of a life-cycle comparison.',
    assumption: 'Illustrative annual savings forecasts for A, B and C are ₹2, ₹3.3 and ₹3.8 lakh, respectively. No discounting or replacements.',
    evaluate(index, fraction) { const investment = [1000000,1500000,2200000][index], savings = [200000,330000,380000][index] * fraction; return { result: calc('simple-payback', { investment, savings }), readings: [reading('Incremental cost', investment, '₹'), reading('Annual savings', savings, '₹/year')] }; },
  },
  'embodied-carbon': {
    title: 'Meet a wall assembly’s carbon budget',
    context: 'Compare illustrative product-stage options for a 500 m² wall. Change the material mass per square metre and the product emission factor.',
    target: 'Stay at or below 40 kg CO₂e per m² of wall.', measure: 'Product-stage intensity', unit: 'kg CO₂e/m²', bound: { max: 40 }, figure: 'section',
    decisions: [decision('Material quantity', ['90 kg/m²', 90], ['75 kg/m²', 75], ['60 kg/m²', 60]), decision('Product factor', ['0.8 kg CO₂e/kg', .8], ['0.6 kg CO₂e/kg', .6], ['0.4 kg CO₂e/kg', .4])],
    hint: 'Multiply mass per square metre by emissions per kilogram. Changing either term affects the intensity.',
    lesson: 'Lower quantities and lower factors are independent routes to reduction. Compare assemblies with equivalent performance.',
    assumption: 'Illustrative A1–A3 factors assume equivalent function. The calculation covers product-stage emissions.',
    evaluate(mass, factor) { const total = calc('material-carbon', { quantity: mass * 500, factor }); return { result: total / 500, readings: [reading('Total material mass', mass * 500, 'kg'), reading('Total product emissions', total, 'kg CO₂e')] }; },
  },
};

export function evaluateDesign(challenge: Challenge, first: number, second: number, bound = challenge.bound) {
  const [a, b] = challenge.decisions;
  const output = challenge.evaluate(a.options[first][1], b.options[second][1]);
  const { min, max } = bound;
  const met = (min === undefined || output.result >= min - 1e-9) && (max === undefined || output.result <= max + 1e-9);
  return { ...output, met };
}
