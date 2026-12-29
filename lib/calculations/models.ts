import { requireValue, type Values } from "./core";

const rad = Math.PI / 180;
export function solarPosition(v: Values) {
  requireValue(v.day <= v.yearDays, "Day of year exceeds the chosen year length.");
  const gamma = 2 * Math.PI / v.yearDays * (v.day - 1 + (v.hour - 12) / 24);
  const equationOfTime = 229.18 * (0.000075 + 0.001868*Math.cos(gamma) - 0.032077*Math.sin(gamma)
    - 0.014615*Math.cos(2*gamma) - 0.040849*Math.sin(2*gamma));
  const decl = 0.006918 - 0.399912*Math.cos(gamma) + 0.070257*Math.sin(gamma)
    - 0.006758*Math.cos(2*gamma) + 0.000907*Math.sin(2*gamma)
    - 0.002697*Math.cos(3*gamma) + 0.00148*Math.sin(3*gamma);
  const hourAngle = ((60*v.hour + equationOfTime + 4*v.lon - 60*v.zone) / 4 - 180) * rad;
  const lat = v.lat * rad;
  const east = -Math.cos(decl)*Math.sin(hourAngle);
  const north = Math.cos(lat)*Math.sin(decl) - Math.sin(lat)*Math.cos(decl)*Math.cos(hourAngle);
  const up = Math.sin(lat)*Math.sin(decl) + Math.cos(lat)*Math.cos(decl)*Math.cos(hourAngle);
  return { altitude: Math.atan2(up, Math.hypot(north, east))/rad,
    azimuth: (360 + Math.atan2(east, north)/rad)%360, horizontal: Math.hypot(north,east) };
}
export function saturation(temperature: number): number {
  // ASHRAE Fundamentals 2017, chapter 1, equations 5 and 6. Pressure in Pa.
  const t = temperature + 273.15;
  const ln = temperature <= 0.01
    ? -5674.5359/t + 6.3925247 - 0.009677843*t + 6.2215701e-7*t*t
      + 2.0747825e-9*t**3 - 9.484024e-13*t**4 + 4.1635019*Math.log(t)
    : -5800.2206/t + 1.3914993 - 0.048640239*t + 4.1764768e-5*t*t
      - 1.4452093e-8*t**3 + 6.5459673*Math.log(t);
  return Math.exp(ln);
}
export function humidityRatio(v: Values) {
  const vapor = v.rh/100 * saturation(v.air);
  requireValue(v.pressure*1000 > vapor, "Vapour pressure must be lower than barometric pressure.");
  return 0.621945 * vapor / (v.pressure*1000 - vapor);
}
export function dewPoint(v: Values) {
  const target = saturation(v.air)*v.rh/100;
  requireValue(target >= saturation(-100), "Dew point is below the supported −100 °C range.");
  let lo = -100, hi = v.air;
  for (let i=0;i<64;i++) {
    const mid=(lo+hi)/2;
    if (saturation(mid) < target) lo=mid; else hi=mid;
  }
  return (lo+hi)/2;
}
export function pmv(v: Values) {
  // Independently solve the ISO 7730:2005 clothing surface heat balance by bisection.
  const vapor = v.rh*10*Math.exp(16.6536 - 4030.183/(v.air + 235));
  requireValue(vapor <= 2700, "Water vapour pressure exceeds the ISO model limit of 2700 Pa.");
  const metabolism = v.met * 58.15, insulation = v.clo * 0.155;
  const clothingArea = insulation <= 0.078 ? 1 + 1.29*insulation : 1.05 + 0.645*insulation;
  const skin = 35.7 - 0.028*metabolism;
  function clothingLoss(t: number) {
    const convection = Math.max(12.1*Math.sqrt(v.speed), 2.38*Math.abs(t-v.air)**0.25);
    return clothingArea * (3.96e-8*((t+273)**4-(v.mrt+273)**4) + convection*(t-v.air));
  }
  let lo = Math.min(v.air,v.mrt,skin)-1, hi = Math.max(v.air,v.mrt,skin)+1;
  for (let i=0;i<70;i++) {
    const t = (lo+hi)/2;
    if (t + insulation*clothingLoss(t) > skin) hi=t; else lo=t;
  }
  const thermalLoad = metabolism - clothingLoss((lo+hi)/2)
    - 0.00305*(5733 - 6.99*metabolism-vapor) - Math.max(0,0.42*(metabolism-58.15))
    - 1.7e-5*metabolism*(5867-vapor) - 0.0014*metabolism*(34-v.air);
  const vote = (0.303*Math.exp(-0.036*metabolism)+0.028)*thermalLoad;
  requireValue(Math.abs(vote)<=2, "Predicted sensation exceeds the ISO model applicability range of −2 to +2.");
  return vote;
}
export function tankStep(opening: number, inflow: number, demand: number, capacity: number) {
  requireValue([opening,inflow,demand,capacity].every(n => Number.isFinite(n) && n>=0), "Tank inputs must be finite and nonnegative.");
  requireValue(opening<=capacity, "Opening storage exceeds tank capacity.");
  // Yield-before-spillage period balance. Smaller intervals improve timing fidelity.
  const available = opening + inflow;
  const supplied = Math.min(available,demand);
  const residual = available-supplied;
  return {supplied,closing:Math.min(residual,capacity),overflow:Math.max(0,residual-capacity),shortage:demand-supplied};
}
export function annuity(rate: number, years: number) {
  return rate === 0 ? years : -Math.expm1(-years*Math.log1p(rate))/rate;
}
export function annuityIrr(invest: number, income: number, years: number) {
  requireValue(invest>0 && income>0 && years>=1, "Positive initial cost, recurring savings and term are required.");
  // The single sign change produces one root on (-1, infinity).
  let lo = -1+Number.EPSILON, hi = Math.max(1,income/invest);
  for(let i=0;i<120;i++) {
    const mid = (lo+hi)/2;
    if (income*annuity(mid,years)>invest) lo=mid; else hi=mid;
  }
  return (lo+hi)*50;
}

