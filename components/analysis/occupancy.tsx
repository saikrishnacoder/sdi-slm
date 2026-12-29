'use client';
import {useState} from 'react';
import {occupancyStudy,type AnalysisProps,type OccupancySetup} from '../../lib/analysis/models';
import {Actions,Card,Field,MetricTile,Safe,f} from './common';
const assumptions=['Per-person heat and electricity use assume simultaneous activity. Operating hours apply to the connected workstation power.',
 'Zone breathing-air flow is Rp × occupants + Ra × area. Enter space-specific rates from the applicable standard and edition for project use. System ventilation effectiveness and diversity require separate assessment.',
 'Water demand includes all modeled occupants. The wastewater return fraction is an explicit assumption. Emergency autonomy uses usable stored water divided by critical daily demand.',
 'Methods: Thermal Comfort Complete Study Guide, HVAC Complete Study Guide, Water Sufficiency Module Notes and Resilience Study Guide.'];
const inputs:{key:keyof OccupancySetup;name:string;unit?:string}[]=[
 {key:'occupants',name:'Occupants'},{key:'area',name:'Occupied floor area',unit:'m²'},
 {key:'sensible',name:'Sensible gain per person',unit:'W'},{key:'latent',name:'Latent gain per person',unit:'W'},
 {key:'airflowPerson',name:'Outdoor air per person',unit:'L/s'},{key:'airflowArea',name:'Outdoor air per area',unit:'L/s·m⁻²'},
 {key:'plugPower',name:'Plug load per person',unit:'W'},{key:'hours',name:'Operating hours',unit:'h/yr'},
 {key:'waterRate',name:'Water per person per day',unit:'L'},{key:'returnFraction',name:'Wastewater return fraction'},
 {key:'emergencyRate',name:'Critical daily water per person',unit:'L'},{key:'stored',name:'Usable emergency storage',unit:'L'}];
export function OccupancyPanel({project,onSave}:AnalysisProps) {
 const [s,set]=useState<OccupancySetup>(()=>({occupants:project?.occupants??30,area:project?.area??60,sensible:75,latent:45,airflowPerson:5,airflowArea:.6,plugPower:80,hours:project?.hours??1800,waterRate:45,returnFraction:.8,emergencyRate:25,stored:3000}));
 const [source,setSource]=useState('Illustrative classroom rates from the Thermal Comfort study guide'),res=Safe(()=>occupancyStudy(s)),r=res.value;
 return <><Card title="Occupancy and services" subtitle="Change the occupied headcount to recalculate ventilation, internal gains, equipment energy and water demand together. Default service rates are illustrative.">
 <div className="ba-grid">{inputs.map(k=><Field key={k.key} label={k.name} unit={k.unit} value={s[k.key]} onChange={v=>set(p=>({...p,[k.key]:v}))}/>)}</div>
 <label className="ba-field">Space classification, rate source and edition<input type="text" value={source} onChange={e=>setSource(e.target.value)}/></label></Card>
 <Card title="Linked service demand">{res.error&&<p className="ba-alert" role="alert">{res.error}</p>}{r&&<><div className="ba-metrics"><MetricTile name="Sensible occupant gain" value={f(r.sensible)} unit="W"/><MetricTile name="Latent occupant gain" value={f(r.latent)} unit="W"/>
 <MetricTile name="Outdoor air" value={f(r.air)} unit="L/s"/><MetricTile name="Plug electricity" value={f(r.electricity)} unit="kWh/yr"/><MetricTile name="Daily water demand" value={f(r.daily)} unit="L/day"/>
 <MetricTile name="Wastewater generation" value={f(r.wastewater)} unit="L/day"/><MetricTile name="Critical water demand" value={f(r.critical)} unit="L/day"/><MetricTile name="Water autonomy" value={f(r.autonomy,2)} unit="days"/></div>
 <details><summary>Intermediate values and assumptions</summary><p>Breathing-zone flow = {f(r.peopleAir)} L/s from people + {f(r.areaAir)} L/s from floor area. Connected plug power = {f(r.equipment)} kW.</p><ul className="ba-list">{assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>
 <Actions onSave={onSave} snapshot={{title:'Occupancy and services',inputs:{...s,ventilationRateSource:source},results:{'Sensible people gain (W)':r.sensible,'Latent people gain (W)':r.latent,'Outdoor air (L/s)':r.air,'Equipment (kWh/year)':r.electricity,'Water (L/day)':r.daily,'Wastewater (L/day)':r.wastewater,'Critical demand (L/day)':r.critical,'Water autonomy (days)':r.autonomy??'No critical demand'},assumptions,createdAt:''}}/></>}</Card></>;
}
