import { challenges, type Challenge } from './challenges';

export type Axis = 0 | 1;
export type Choice = 0 | 1 | 2;
export type Pair = [Choice, Choice];
export type Level = {
  title: string;
  brief: string;
  bound: Challenge['bound'];
  excluded?: readonly [axis: Axis, choice: Choice];
};

const level = (title: string, brief: string, bound: Level['bound'], excluded?: Level['excluded']): Level =>
  ({ title, brief, bound, excluded });
const courseTarget = (id: string, title: string): Level =>
  level(title, challenges[id].target, challenges[id].bound);

export const levels: Record<string, readonly [Level, Level, Level]> = {
  energy: [
    level('First retrofit', 'The deep retrofit is still unfunded. Keep the annual energy deficit within 75,000 kWh using the available demand strategies.', { min: -75000 }, [0, 2]),
    level('Shared rooftop', 'A terrace takes up part of the roof. Keep the annual deficit within 25,000 kWh using at most 45 kWp of PV.', { min: -25000 }, [1, 2]),
    courseTarget('energy', 'Net-zero handover'),
  ],
  'heat-transfer': [
    level('Street elevation', 'The exposed wall must be at least 15 m². Bring its conductive heat gain down to 400 W or less.', { max: 400 }, [1, 2]),
    courseTarget('heat-transfer', 'Afternoon heat'),
    level('Masonry retrofit', 'The insulated brick option is unavailable. Reshape the exposed wall and keep gain at or below 180 W.', { max: 180 }, [0, 2]),
  ],
  'passive-design': [
    level('First shadow', 'The client wants a window at least 2 m tall. Shade at least half its height at the design hour.', { min: 50 }, [0, 2]),
    courseTarget('passive-design', 'Shade to the sill'),
    level('Narrow setback', 'The overhang can project at most 1.15 m. Keep the full window height shaded.', { min: 100 }, [1, 2]),
  ],
  'thermal-comfort': [
    level('Warm perimeter', 'The cooling panels are offline, so the coolest surface setting is unavailable. Keep predicted dissatisfaction at or below 20%.', { max: 20 }, [1, 2]),
    courseTarget('thermal-comfort', 'Office comfort'),
    level('Dress code', 'Light clothing is unavailable at this workstation. Adjust the remaining choices to keep predicted dissatisfaction within 6%.', { max: 6 }, [0, 0]),
  ],
  'operative-temperature': [
    level('Afternoon shift', 'Surface cooling is unavailable. Keep the desk at an operative temperature of 27 °C or less.', { max: 27 }, [1, 2]),
    courseTarget('operative-temperature', 'Comfort band'),
    level('Setpoint reset', 'A demand-response event rules out the coldest air setting. Keep the desk between 25 and 25.5 °C operative.', { min: 25, max: 25.5 }, [0, 2]),
  ],
  'indoor-air-quality': [
    level('Small-group booking', 'The highest supply setting is unavailable. Choose a group and deliver enough outdoor air to cover its requirement.', { min: 0 }, [1, 2]),
    courseTarget('indoor-air-quality', 'Open the hall'),
    level('Fuller house', 'The booking must seat at least 24 people. Meet the outdoor-air requirement with no more than 10 L/s of excess supply.', { min: 0, max: 10 }, [0, 0]),
  ],
  'hvac-design': [
    level('First load estimate', 'The 5 W/m² lighting package is unavailable. Keep the design-hour load at or below 33 kW.', { max: 33 }, [1, 2]),
    courseTarget('hvac-design', 'Coil budget'),
    level('Smaller coil', 'A smaller coil can serve up to 27 kW. Pair a wall upgrade with a lighting decision that stays within that capacity.', { max: 27 }),
  ],
  'mechanical-hvac': [
    level('Plant tune-up', 'The COP 5 plant is unavailable. Keep electricity use within 20,000 kWh over the operating period.', { max: 20000 }, [0, 2]),
    courseTarget('mechanical-hvac', 'Energy allowance'),
    level('Pump availability', 'The 0.4 kW auxiliary package is unavailable. Meet a tighter electricity allowance of 14,000 kWh.', { max: 14000 }, [1, 2]),
  ],
  water: [
    level('Starter tank', 'There is room for at most a 20,000 L tank. Retain at least 16,000 L from the storm.', { min: 16000 }, [1, 2]),
    courseTarget('water', 'Storm capture'),
    level('Overflow reserve', 'The full roof is available. Capture at least 28,000 L to supply the reserve after the storm.', { min: 28000 }),
  ],
  resilience: [
    level('Short interruption', 'The largest tank is unavailable. Keep the critical functions supplied for at least three days.', { min: 3 }, [0, 2]),
    courseTarget('resilience', 'Four-day outage'),
    level('Delayed delivery', 'The water truck is five days away. Maintain at least 3,000 L/day of critical service throughout the wait.', { min: 5 }, [1, 2]),
  ],
  cost: [
    level('Pilot investment', 'Only packages A and B fit the pilot budget. Find a savings scenario that pays back within 6.5 years.', { max: 6.5 }, [0, 2]),
    courseTarget('cost', 'Investment review'),
    level('Conservative forecast', 'The review caps realised savings at 85% of forecast. Find a package that still pays back within 5.4 years.', { max: 5.4 }, [1, 2]),
  ],
  'embodied-carbon': [
    level('First specification', 'The lightest assembly is unavailable. Bring product-stage intensity to 55 kg CO₂e/m² or less.', { max: 55 }, [0, 2]),
    courseTarget('embodied-carbon', 'Carbon budget'),
    level('Tighter procurement', 'The design team lowers the allowance to 25 kg CO₂e/m². Select a quantity and a product factor that fit.', { max: 25 }),
  ],
};

export function available(level: Level, axis: Axis, choice: Choice) {
  return level.excluded?.[0] !== axis || level.excluded[1] !== choice;
}
