'use client';
import { useState } from 'react';
import { ChevronUp,ChevronDown,Plus,Trash2 } from 'lucide-react';
import { envelope,type AnalysisProps,type EnvelopeSetup,type Layer } from '../../lib/analysis/models';
import { Actions,Card,Field,MetricTile,Safe,f } from './common';

const colors=['#68938e','#c29a6e','#e4bf73','#80a8ae','#8f9cb1','#b18d93'];
const starter:Layer[]=[
  {id:'brick',name:'Masonry',mm:200,conductivity:0.8,density:1800,rate:null,carbonFactor:null},
  {id:'insulation',name:'Insulation',mm:50,conductivity:0.04,density:40,rate:null,carbonFactor:null},
  {id:'plaster',name:'Internal plaster',mm:15,conductivity:0.6,density:1400,rate:null,carbonFactor:null}
];
const assumptions=['One-dimensional steady-state conduction through a homogeneous wall area. Layer order runs from outdoors to indoors.',
  'Electricity uses the positive conductive wall load × equivalent annual full-load hours ÷ constant cooling COP. Other loads, thermal mass and plant auxiliaries are outside this estimate.',
  'The baseline uses the same area, temperatures, COP and hours. Product-stage carbon uses material mass × supplied A1–A3 factor.',
  'Partial life-cycle cost combines material purchase cost and discounted wall-related electricity at a constant real tariff. Installation, maintenance, replacements and residual value are excluded.',
  'Source methods: Heat Transfer Study Guide, Energy Performance Complete Guide, Embodied Carbon Study Guide, Cost and Affordability Study Guide. Starting material properties are illustrative assumptions.'];
type EnvelopeResults=ReturnType<typeof envelope>;
function Section({s,r}:{s:EnvelopeSetup;r:EnvelopeResults}) {
  const total=s.layers.reduce((t,l)=>t+l.mm,0);
  const coords=[70]; for(const layer of s.layers) coords.push(coords[coords.length-1]+380*layer.mm/total);
  const high=Math.max(s.outside,s.inside),low=Math.min(s.outside,s.inside);
  const level=(t:number)=>high===low?105:42+110*(high-t)/(high-low);
  const path=[[46,level(s.outside)],...coords.map((ax,i)=>[ax,level(r.interfaces[i])]),[474,level(s.inside)]];
  return <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 520 205" role="img" aria-label="Wall cross-section with a calculated interface-temperature line">
    <text x="18" y="24">OUTSIDE · {f(s.outside)} °C</text><text x="502" y="24" textAnchor="end">INSIDE · {f(s.inside)} °C</text>
    {s.layers.map((l,i)=><rect key={l.id} x={coords[i]} y="37" width={coords[i+1]-coords[i]} height="122" fill={colors[i%colors.length]} stroke="var(--ba-card)" strokeWidth="1"/>)}
    <polyline points={path.map(pt=>pt.join(',')).join(' ')} fill="none" stroke="#183c46" strokeWidth="3"/>
    {coords.map((cx,i)=><circle key={i} cx={cx} cy={level(r.interfaces[i])} r="4.2" fill="white" stroke="#183c46" strokeWidth="2"><title>{f(r.interfaces[i],2)} °C</title></circle>)}
    <path d="M70 170v8m0-4h380m0-4v8" stroke="var(--ba-muted)" fill="none"/><text x="260" y="196" textAnchor="middle">{f(total)} mm assembly</text>
  </svg><figcaption>Layer width follows thickness. The line shows calculated interface temperatures, including surface films.</figcaption></figure>;
}
export function EnvelopePanel({project,onSave}:AnalysisProps) {
  const [s,set]=useState<EnvelopeSetup>(()=>({layers:starter.map(l=>({...l})),area:project?.wallArea??100,inside:25,outside:35,filmIn:.13,filmOut:.04,
    hours:1200,cop:3,tariff:project?.tariff??null,grid:project?.gridFactor??null,baselineU:2.6,period:project?.life??20,discount:6}));
  const [sources,setSources]=useState(''); const res=Safe(()=>envelope(s)), r=res.value;
  const put=(key:keyof Omit<EnvelopeSetup,'layers'>,v:number|null)=>set(prev=>({...prev,[key]:v}));
  const updateLayer=(i:number,changes:Partial<Layer>)=>set(prev=>({...prev,layers:prev.layers.map((l,j)=>j===i?{...l,...changes}:l)}));
  const move=(i:number,d:number)=>set(prev=>{const list=[...prev.layers];[list[i],list[i+d]]=[list[i+d],list[i]];return {...prev,layers:list};});
  return <>
  <Card title="Wall assembly" subtitle="Edit an outside-to-inside section to see how each layer changes heat flow. Starting values are illustrative.">
    {r&&<><Section s={s} r={r}/><div className="ba-palette">{s.layers.map((l,i)=><span key={l.id}><i style={{background:colors[i%colors.length]}}/>{l.name || 'Unnamed layer'} · {f(l.mm)} mm</span>)}</div></>}
    <div className="ba-scroll"><table><thead><tr><th>Material</th><th>Thickness (mm)</th><th>Conductivity (W/m·K)</th><th>Density (kg/m³)</th><th>Layer R (m²K/W)</th><th>Order</th></tr></thead><tbody>{s.layers.map((l,i)=><tr key={l.id}><td><input type="text" aria-label={'Material name '+(i+1)} value={l.name} onChange={e=>updateLayer(i,{name:e.target.value})}/></td>{(['mm','conductivity','density'] as const).map(k=><td key={k}><input type="number" min="0" step="any" aria-label={l.name+' '+k} value={Number.isFinite(l[k])?l[k]:''} onChange={e=>updateLayer(i,{[k]:e.target.value===''?NaN:Number(e.target.value)})}/></td>)}<td>{f(r?.parts[i].resistance??null,3)}</td><td><div className="ba-tools"><button className="ba-icon" title="Move outward" aria-label={'Move '+l.name+' outward'} disabled={i===0} onClick={()=>move(i,-1)}><ChevronUp size={16}/></button><button className="ba-icon" title="Move inward" aria-label={'Move '+l.name+' inward'} disabled={i===s.layers.length-1} onClick={()=>move(i,1)}><ChevronDown size={16}/></button><button className="ba-icon" title="Remove layer" aria-label={'Remove '+l.name} disabled={s.layers.length===1} onClick={()=>set(p=>({...p,layers:p.layers.filter(a=>a.id!==l.id)}))}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>
    <div className="ba-tools"><button onClick={()=>set(p=>({...p,layers:[...p.layers,{...starter[0],id:crypto.randomUUID(),name:'New layer',mm:20}]}))}><Plus size={16}/>Add layer</button></div>
    </Card>
    <Card title="Boundary conditions" subtitle={project?.name?'Project: '+project.name:'Inputs apply only to this assembly.'}><div className="ba-grid">
      <Field label="Wall area" value={s.area} unit="m²" onChange={v=>put('area',v)}/><Field label="Outdoor air" value={s.outside} unit="°C" onChange={v=>put('outside',v)}/>
      <Field label="Indoor air" value={s.inside} unit="°C" onChange={v=>put('inside',v)}/><Field label="Reference wall U" value={s.baselineU} unit="W/m²K" onChange={v=>put('baselineU',v)}/>
      <Field label="Cooling COP" value={s.cop} onChange={v=>put('cop',v)}/><Field label="Equivalent cooling hours" value={s.hours} unit="h/yr" onChange={v=>put('hours',v)}/>
    </div><details><summary>Surface films, costs and carbon factors</summary><div className="ba-grid">
      <Field label="Outside film R" value={s.filmOut} unit="m²K/W" onChange={v=>put('filmOut',v)}/><Field label="Inside film R" value={s.filmIn} unit="m²K/W" onChange={v=>put('filmIn',v)}/>
      <Field label="Electricity tariff" value={s.tariff} unit="₹/kWh" onChange={v=>put('tariff',Number.isFinite(v)?v:null)}/><Field label="Grid emission factor" value={s.grid} unit="kgCO₂e/kWh" onChange={v=>put('grid',Number.isFinite(v)?v:null)}/>
      <Field label="Study period" value={s.period} unit="yr" onChange={v=>put('period',v)}/><Field label="Real discount rate" value={s.discount} unit="%" onChange={v=>put('discount',v)}/>
    </div><div className="ba-scroll"><table><thead><tr><th>Material</th><th>A1–A3 factor (kgCO₂e/kg)</th><th>Material rate (₹/m³)</th></tr></thead><tbody>{s.layers.map((l,i)=><tr key={l.id}><td>{l.name}</td>{(['carbonFactor','rate'] as const).map(k=><td key={k}><input type="number" step="any" aria-label={l.name+' '+k} value={l[k]??''} onChange={e=>updateLayer(i,{[k]:e.target.value===''?null:Number(e.target.value)})}/></td>)}</tr>)}</tbody></table></div>
      <label className="ba-field">Rate and factor sources<textarea rows={2} value={sources} placeholder="Supplier, declaration or tariff, geography and year" onChange={e=>setSources(e.target.value)}/></label>
    </details></Card>
    <Card title="Linked performance estimates"><p className="ba-flow">Layer resistance → wall U-value → conductive cooling load → electricity, cost and carbon</p>
      {res.error&&<p role="alert" className="ba-alert">{res.error}</p>}
      {r&&<><div className="ba-metrics">
        <MetricTile name="Assembly U-value" value={f(r.u,3)} unit="W/m²K"/><MetricTile name="Conductive heat flow" value={f(r.heat)} unit="W"/>
        <MetricTile name="Cooling load from wall" value={f(r.load,2)} unit="kW"/><MetricTile name="Cooling electricity" value={f(r.energy)} unit="kWh/yr"/>
        <MetricTile name="Saving vs reference" value={f(r.saved)} unit="kWh/yr"/><MetricTile name="Operating emissions" value={f(r.annualCarbon)} unit="kgCO₂e/yr"/>
        <MetricTile name="Product-stage carbon" value={f(r.embodied)} unit="kgCO₂e"/><MetricTile name="Material cost" value={f(r.upfrontCost)} unit="₹"/><MetricTile name="Partial life-cycle cost" value={f(r.lifeCost)} unit="₹"/>
      </div><p className="ba-note">A dash indicates a missing project rate or emission factor. Negative heat flow is outward.</p>
      <details><summary>Method, intermediate values and sources</summary><p>R = Rₒ + Σ(t / k) + Rᵢ = {f(r.totalR,4)} m²K/W. U = 1/R. Reference cooling electricity = {f(r.baselineEnergy)} kWh/year.</p><ul className="ba-list">{assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>
      <Actions onSave={onSave} snapshot={{title:'Wall assembly analysis',inputs:{...s,sources},results:{'U (W/m²K)':r.u,'Heat flow (W)':r.heat,'Cooling (kWh/year)':r.energy,'Saving (kWh/year)':r.saved,'A1–A3 carbon (kgCO₂e)':r.embodied??'Missing factor','Operating emissions (kgCO₂e/year)':r.annualCarbon??'Missing factor','Material cost (INR)':r.upfrontCost??'Missing rate','Partial life-cycle cost (INR)':r.lifeCost??'Missing rate'},assumptions,createdAt:''}}/></>}
    </Card></>;
}
