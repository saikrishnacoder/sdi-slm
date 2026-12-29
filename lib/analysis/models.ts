export interface AnalysisProject {
  name?: string; area?: number; occupants?: number; latitude?: number | null; longitude?: number | null;
  tariff?: number | null; gridFactor?: number | null; wallArea?: number | null; orientation?: number; timezoneOffset?: number | null;
  hours?: number; life?: number;
}
export interface AnalysisSnapshot {
  title: string; inputs: Record<string, unknown>; results: Record<string, string | number>;
  assumptions: string[]; createdAt: string;
}
export interface AnalysisProps { project?: AnalysisProject; onSave?: (result: AnalysisSnapshot) => void }

export function within(value: number, label: string, min = 0, max = Infinity): number {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(label + ' must be a finite value between ' + min + ' and ' + (max === Infinity ? 'the supported maximum' : max) + '.');
  }
  return value;
}
function positive(value: number, label: string) {
  if (!(value > 0) || !Number.isFinite(value)) throw new Error(label + ' must be greater than zero.');
  return value;
}

export interface Layer {
  id: string; name: string; mm: number; conductivity: number; density: number;
  carbonFactor: number | null; rate: number | null;
}
export interface EnvelopeSetup {
  layers: Layer[]; area: number; inside: number; outside: number; filmIn: number;
  filmOut: number; hours: number; cop: number; tariff: number | null; grid: number | null;
  baselineU: number; period: number; discount: number;
}
export function envelope(setup: EnvelopeSetup) {
  const { layers, area, inside, outside, filmIn, filmOut, hours, cop, tariff, grid, baselineU, period, discount } = setup;
  positive(area, 'Wall area'); positive(cop, 'COP'); positive(baselineU, 'Reference U-value');
  within(inside, 'Indoor temperature', -100, 150); within(outside, 'Outdoor temperature', -100, 150);
  within(filmIn, 'Inside surface film resistance', 0, 3); within(filmOut, 'Outside surface film resistance', 0, 3);
  within(hours, 'Equivalent hours per year', 0, 8760); within(period, 'Study period', 1, 150);
  if (!Number.isInteger(period)) throw new Error('Enter a whole number of study years.');
  within(discount, 'Discount rate', 0, 100);
  if (tariff !== null) within(tariff, 'Energy tariff'); if (grid !== null) within(grid, 'Grid factor');
  if (!layers.length) throw new Error('Add a material layer to analyse the wall.');
  const parts = layers.map(layer => {
    positive(layer.mm, 'Layer thickness'); positive(layer.conductivity, 'Thermal conductivity'); positive(layer.density, 'Material density');
    if (layer.carbonFactor !== null && !Number.isFinite(layer.carbonFactor)) throw new Error('Enter a finite material emission factor.');
    if (layer.rate !== null) within(layer.rate, 'Unit cost');
    const volume = area * layer.mm / 1000, mass = volume * layer.density;
    return { resistance: layer.mm / 1000 / layer.conductivity, volume, mass,
      carbon: layer.carbonFactor === null ? null : mass * layer.carbonFactor,
      cost: layer.rate === null ? null : volume * layer.rate };
  });
  const totalR = filmIn + filmOut + parts.reduce((a,b) => a + b.resistance, 0);
  const u = 1 / totalR, delta = outside - inside, flux = delta / totalR;
  let temp = outside - flux * filmOut;
  const interfaces = [temp, ...parts.map(p => { temp -= flux * p.resistance; return temp; })];
  const load = Math.max(0, flux * area) / 1000;
  const energy = load * hours / cop, baselineEnergy = Math.max(0, baselineU * delta * area / 1000) * hours / cop;
  const annualCost = tariff === null ? null : energy * tariff, annualCarbon = grid === null ? null : energy * grid;
  const upfrontCost = parts.some(p => p.cost === null) ? null : parts.reduce((sum,p) => sum + (p.cost ?? 0), 0);
  const embodied = parts.some(p => p.carbon === null) ? null : parts.reduce((sum,p) => sum + (p.carbon ?? 0), 0);
  const presentFactor = discount === 0 ? period : (1 - (1 + discount / 100) ** -period) / (discount / 100);
  return { parts, totalR, u, interfaces, heat: flux * area, load, energy, baselineEnergy, saved: baselineEnergy-energy,
    annualCost, annualCarbon, upfrontCost, embodied, lifeCost: upfrontCost === null || annualCost === null ? null : upfrontCost + annualCost * presentFactor };
}

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const DAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
export interface Catchment { id: string; name: string; area: number; runoff: number }
export interface WaterSetup {
  catchments: Catchment[]; rainfall: number[]; occupants: number; daily: number;
  dailyRain?: number[][];
  greyFraction: number; recovery: number; reuseFraction: number; initial: number; capacity: number; loss: number;
}
export function waterBalance(s: WaterSetup) {
  within(s.occupants,'Occupants'); if (!Number.isInteger(s.occupants)) throw new Error('Occupancy must be a whole number.');
  within(s.daily,'Daily demand'); within(s.capacity,'Tank capacity'); within(s.initial,'Initial storage',0,s.capacity);
  within(s.greyFraction,'Greywater fraction',0,1); within(s.recovery,'Recovery fraction',0,1); within(s.reuseFraction,'Eligible non-potable fraction',0,1);
  within(s.loss,'Monthly rain loss'); if (s.rainfall.length !== 12) throw new Error('Provide all 12 monthly rainfall depths, including measured zeros.');
  const effective = s.catchments.reduce((sum,c) => sum + within(c.area,'Catchment area') * within(c.runoff,'Runoff coefficient',0,1),0);
  let opening = s.initial;
  if (s.dailyRain && (s.dailyRain.length!==12 || s.dailyRain.some((m,i)=>m.length!==DAYS[i] && !(i===1&&m.length===29)))) throw new Error('Include one observation per day in every calendar month.');
  const months = s.rainfall.map((mm,i) => {
    const rainSteps=s.dailyRain?s.dailyRain[i]:[mm];
    let monthlyLoss=s.loss;
    const row={month:MONTHS[i],opening,harvest:0,demand:0,grey:0,reuse:0,rainUsed:0,closing:opening,overflow:0,deficit:0};
    for (const depth of rainSteps) {
    within(depth,'Rainfall'); const lost=Math.min(monthlyLoss,depth); monthlyLoss-=lost;
    const harvest = effective*(depth-lost);
    const demand = s.occupants * s.daily * (s.dailyRain?1:DAYS[i]), eligible = demand * s.reuseFraction;
    const grey = demand * s.greyFraction * s.recovery, reuse = Math.min(grey, eligible);
    const rainUsed = Math.min(opening + harvest, eligible - reuse), remainder = opening + harvest - rainUsed;
    const closing = Math.min(s.capacity, remainder), overflow = remainder - closing;
    const deficit = demand - reuse - rainUsed;
    row.harvest+=harvest; row.demand+=demand; row.grey+=grey; row.reuse+=reuse; row.rainUsed+=rainUsed;
    row.closing=closing; row.overflow+=overflow; row.deficit+=deficit;
    opening=closing;
    }
    return row;
  });
  const sum = (key: 'harvest'|'reuse'|'rainUsed'|'overflow'|'deficit'|'demand') => months.reduce((v,m) => v+m[key],0);
  return { effective, months, harvest:sum('harvest'), demand:sum('demand'), reuse:sum('reuse'), rainUsed:sum('rainUsed'),
    overflow:sum('overflow'), deficit:sum('deficit'), closing:opening };
}

const RAD = Math.PI / 180;
export function solarPosition(latitude: number, longitude: number, offset: number, date: string, hour: number) {
  within(latitude,'Latitude',-90,90); within(longitude,'Longitude',-180,180); within(offset,'UTC offset',-14,14); within(hour,'Clock hour',0,24);
  const day = new Date(date+'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(day.getTime()) || day.toISOString().slice(0,10)!==date) throw new Error('Choose a valid local date.');
  const y=day.getUTCFullYear(), yearDays=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;
  const n=(day.getTime()-Date.UTC(y,0,1))/86400000+1, g=2*Math.PI/yearDays*(n-1+(hour-12)/24);
  const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  const ha = (hour*15+(eq+4*longitude-60*offset)/4-180)*RAD, lat=latitude*RAD;
  const sinAlt = Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha);
  const altitude = Math.asin(Math.max(-1,Math.min(1,sinAlt)))/RAD;
  const azimuth = (Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat))/RAD+180+360)%360;
  return { altitude, azimuth };
}

export function shade(altitude: number, azimuth: number, orientation: number, depth: number, height: number) {
  within(altitude,'Altitude',-90,90); within(azimuth,'Azimuth',0,360); within(orientation,'Wall azimuth',0,360);
  within(depth,'Projection'); positive(height,'Window height');
  const incidence=Math.cos((azimuth-orientation)*RAD);
  const onFacade=altitude>0 && incidence>1e-8;
  const profile=onFacade ? Math.atan2(Math.sin(altitude*RAD),Math.cos(altitude*RAD)*incidence)/RAD : null;
  const span=profile===null ? 0 : Math.min(height,Math.max(0,depth*Math.tan(profile*RAD)));
  return { onFacade, profile, span, fraction: profile===null ? null : span/height };
}

export interface OccupancySetup {
  occupants:number; area:number; sensible:number; latent:number; airflowPerson:number; airflowArea:number;
  plugPower:number; hours:number; waterRate:number; returnFraction:number; emergencyRate:number; stored:number;
}
export function occupancyStudy(s:OccupancySetup) {
  Object.entries(s).forEach(([key,value])=>within(value,key));
  if (!Number.isInteger(s.occupants)) throw new Error('Occupant count must be a whole number.');
  positive(s.area,'Floor area'); within(s.hours,'Operating hours',0,8760); within(s.returnFraction,'Wastewater return fraction',0,1);
  const peopleAir=s.occupants*s.airflowPerson, areaAir=s.area*s.airflowArea, daily=s.occupants*s.waterRate;
  return { sensible:s.occupants*s.sensible,latent:s.occupants*s.latent,peopleAir,areaAir,air:peopleAir+areaAir,
    equipment:s.occupants*s.plugPower/1000, electricity:s.occupants*s.plugPower/1000*s.hours,
    daily,wastewater:daily*s.returnFraction,critical:s.occupants*s.emergencyRate,
    autonomy:s.occupants*s.emergencyRate>0?s.stored/(s.occupants*s.emergencyRate):null };
}
