import {describe,it,expect} from 'vitest';
import {envelope,waterBalance,solarPosition,shade,occupancyStudy,type EnvelopeSetup,type WaterSetup} from '../lib/analysis/models';
import {csvRows,parseWeather,parseSimulation,humidityRatio} from '../lib/analysis/imports';

const wall:EnvelopeSetup={layers:[{id:'a',name:'Test assembly',mm:100,conductivity:.05,density:40,carbonFactor:2,rate:120}],area:100,inside:25,outside:35,filmIn:0,filmOut:0,hours:1000,cop:2,tariff:5,grid:.5,baselineU:1,period:10,discount:0};
const water:WaterSetup={catchments:[{id:'r',name:'roof',area:500,runoff:.8}],rainfall:[1000,...Array<number>(11).fill(0)],occupants:10,daily:20,greyFraction:.5,recovery:.5,reuseFraction:.8,initial:0,capacity:10000,loss:0};
describe('linked wall performance',()=>{
  it('calculates resistance, heat, power, electricity, material quantity, carbon and discounted costs with a consistent boundary',()=>{
    const r=envelope(wall);
    expect(r.totalR).toBe(2);expect(r.u).toBe(.5);expect(r.heat).toBe(500);expect(r.energy).toBe(250);expect(r.saved).toBe(250);expect(r.annualCarbon).toBe(125);expect(r.embodied).toBe(800);
    expect(r.upfrontCost).toBe(1200);expect(r.lifeCost).toBe(13700);expect(r.interfaces).toEqual([35,25]);
  });
  it('adds films, reverses heat direction and preserves missing financial inputs',()=>{
    const r=envelope({...wall,filmIn:.25,filmOut:.25,inside:35,outside:25,tariff:null,grid:null,layers:[{...wall.layers[0],rate:null,carbonFactor:null}]});
    expect(r.u).toBe(.4);expect(r.heat).toBe(-400);expect(r.energy).toBe(0);expect(r.annualCost).toBeNull();expect(r.annualCarbon).toBeNull();expect(r.lifeCost).toBeNull();expect(r.embodied).toBeNull();expect(r.interfaces).toEqual([26,34]);
  });
  it('rejects zero conductivity, impossible COP and invalid study periods',()=>{expect(()=>envelope({...wall,cop:0})).toThrow();expect(()=>envelope({...wall,period:2.5})).toThrow();expect(()=>envelope({...wall,layers:[{...wall.layers[0],conductivity:0}]})).toThrow();});
});
describe('water and occupancy',()=>{
 it('conserves all water and counts treated return only once',()=>{
  const r=waterBalance(water);expect(r.harvest).toBe(400000);expect(r.reuse+r.rainUsed+r.deficit).toBeCloseTo(r.demand);expect(r.rainUsed+r.closing+r.overflow).toBeCloseTo(r.harvest+water.initial);
  expect(r.months[0].closing).toBe(10000);expect(r.months[11].closing).toBe(0);expect(r.months.every(m=>m.closing>=0 && m.closing<=water.capacity)).toBe(true);
 });
 it('accepts zero runoff, rejects impossible recovery, missing months and initial storage above capacity',()=>{
  expect(waterBalance({...water,catchments:[]}).harvest).toBe(0);expect(()=>waterBalance({...water,recovery:1.01})).toThrow();
  expect(()=>waterBalance({...water,rainfall:[20]})).toThrow();expect(()=>waterBalance({...water,initial:15000})).toThrow();
 });
 it('links occupancy to outdoor air, water, heat and plug electricity',()=>{
  const s={occupants:30,area:60,sensible:75,latent:45,airflowPerson:5,airflowArea:.6,plugPower:80,hours:1000,waterRate:45,returnFraction:.8,emergencyRate:25,stored:3000},r=occupancyStudy(s);
  expect(r.air).toBe(186);expect(r.sensible).toBe(2250);expect(r.latent).toBe(1350);expect(r.electricity).toBe(2400);expect(r.wastewater).toBe(1080);expect(r.autonomy).toBe(4);expect(occupancyStudy({...s,occupants:0}).autonomy).toBeNull();expect(()=>occupancyStudy({...s,occupants:.4})).toThrow();
 });
});
describe('solar geometry',()=>{
 it('puts the equatorial equinox sun near zenith at noon and below the horizon at midnight',()=>{expect(solarPosition(0,0,0,'2024-03-20',12).altitude).toBeGreaterThan(87);expect(solarPosition(0,0,0,'2024-03-20',0).altitude).toBeLessThan(-80);});
 it('resolves sun-facing, unlit and partly shaded façades',()=>{expect(shade(45,180,180,1,2).fraction).toBeCloseTo(.5);expect(shade(45,180,0,1,2).fraction).toBeNull();expect(shade(-1,180,180,1,2).fraction).toBeNull();expect(shade(80,180,180,1,2).fraction).toBe(1);});
 it('rejects an invalid calendar date',()=>expect(()=>solarPosition(1,0,0,'2026-02-30',12)).toThrow());
});
describe('weather and simulation imports',()=>{
 it('decodes quoted CSV, escaped quotes, BOM, and missing observations',()=>{
  expect(csvRows('\uFEFF"one,two",three\r\na,"x""y"')).toEqual([['one,two','three'],['a','x"y']]);
  expect(()=>csvRows('a,"b')).toThrow();
  const d=parseWeather('month,temp_c,rain_mm\nJan,20,0\n2,25,','monthly.csv');expect(d.months[0].rain).toBe(0);expect(d.months[1].rain).toBeNull();expect(d.months[2].records).toBe(0);
 });
 it('rejects duplicated months, malformed measurements and unrecognized files',()=>{expect(()=>parseWeather('month,temp_c\n1,20\n1,20','w')).toThrow();expect(()=>parseWeather('month,rh_pct\nJan,200','w')).toThrow();expect(()=>parseWeather('from,to\na,b','w')).toThrow();});
 const head='LOCATION,Station,state,country,source,0,17,78,5.5,0\nDATA PERIODS,1,1,Data,Sunday,1/1,12/31\n';
 function epw(day:number,hour:number) {const row=Array<string>(35).fill('0');row[0]='2025';row[1]='1';row[2]=String(day);row[3]=String(hour);row[6]='20';row[8]='60';row[13]='100';row[20]='90';row[21]='2';row[33]='1';row[34]='1';return row;}
 it('aggregates a complete hourly EPW month with totals and wind directions',()=>{
  const d=parseWeather(head+Array.from({length:744},(_,i)=>epw(1+Math.floor(i/24),i%24+1).join(',')).join('\n'),'one.epw',18);
  expect(d.months[0].temp).toBe(20);expect(d.months[0].solar).toBeCloseTo(74.4);expect(d.months[0].rain).toBe(744);expect(d.months[0].cdd).toBe(62);expect(d.months[0].hdd).toBe(0);expect(d.windRose[2]).toBe(744);
 });
 it('excludes sentinels and withholds partial totals',()=>{const a=epw(1,1);a[6]='99.9';const d=parseWeather(head+a.join(','),'x');expect(d.months[0].temp).toBeNull();expect(d.months[0].rain).toBeNull();expect(d.months[0].solar).toBeNull();});
 it('imports external results without fabricating missing samples',()=>{
  const d=parseSimulation('Time,Room (°C),Status\n01:00,20,ok\n02:00,,ok','sim');expect(d.columns).toEqual(['Room (°C)']);expect(d.data).toEqual([[20],[null]]);expect(()=>parseSimulation('Time,F\na,ok','bad')).toThrow();
 });
 it('approximates a standard moist air state and enforces chart bounds',()=>{expect(humidityRatio(20,50,101.325)).toBeCloseTo(7.25,1);expect(humidityRatio(-1,50,101.325)).toBeNull();});
});
