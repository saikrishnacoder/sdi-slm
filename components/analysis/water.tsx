'use client';
import {useState} from 'react';
import {Plus, Trash2, Download} from 'lucide-react';
import {waterBalance,MONTHS,type AnalysisProps,type WaterSetup} from '../../lib/analysis/models';
import {Actions,Card,Field,MetricTile,Safe,detailsToCsv,download,f} from './common';

const sources=['Water Sufficiency Module Notes, modules 5–8. One millimetre on one square metre equals one litre.',
  'One non-leap calendar year; daily demand and occupancy are constant. Monthly inputs can hide short dry spells.',
  'This model serves eligible non-potable uses with treated greywater first, followed by stored rain. Other demand and any shortage require external make-up.',
  'Gross demand includes reused water. Reuse is counted once. Rain entering in a month is available before overflow; intramonth tank peaks require a daily balance.',
  'The tank stores rain only. Excess greywater leaves the model; opening storage is user-specified and is not annual harvested supply.'];
export function WaterPanel({project,onSave}:AnalysisProps) {
  const [s,set]=useState<WaterSetup>(()=>({catchments:[{id:'roof',name:'Roof',area:200,runoff:.8}],rainfall:Array<number>(12).fill(NaN),occupants:project?.occupants??10,daily:45,
    greyFraction:.4,recovery:.8,reuseFraction:.45,initial:0,capacity:10000,loss:0}));
  const put=(key:keyof WaterSetup,v:number)=>set(p=>({...p,[key]:v}));
  const [origin,setOrigin]=useState(''); const res=Safe(()=>waterBalance(s)),r=res.value;
  return <><Card title="Catchment and storage" subtitle="Enter the surfaces draining to the rain tank. Starting dimensions and water-use fractions are illustrative.">
   {s.catchments.map((c,i)=><div className="ba-grid" key={c.id}><label className="ba-field">Catchment name<input type="text" value={c.name} onChange={e=>set(p=>({...p,catchments:p.catchments.map((x,j)=>j===i?{...x,name:e.target.value}:x)}))}/></label>
   <Field label="Connected area" value={c.area} unit="m²" onChange={v=>set(p=>({...p,catchments:p.catchments.map((x,j)=>i===j?{...x,area:v}:x)}))}/>
   <Field label="Runoff coefficient" min={0} max={1} value={c.runoff} onChange={v=>set(p=>({...p,catchments:p.catchments.map((x,j)=>i===j?{...x,runoff:v}:x)}))}/>
   <div className="ba-tools"><button aria-label={'Remove '+c.name} disabled={s.catchments.length===1} onClick={()=>set(p=>({...p,catchments:p.catchments.filter(x=>x.id!==c.id)}))}><Trash2 size={15}/>Remove</button></div></div>)}
   <div><button onClick={()=>set(p=>({...p,catchments:[...p.catchments,{id:crypto.randomUUID(),name:'Catchment',area:0,runoff:.8}]}))}><Plus size={16}/>Add surface</button></div>
   <div className="ba-grid"><Field label="Usable tank capacity" value={s.capacity} unit="L" onChange={v=>put('capacity',v)}/><Field label="Opening storage" value={s.initial} unit="L" onChange={v=>put('initial',v)}/><Field label="Monthly depth loss" value={s.loss} unit="mm" onChange={v=>put('loss',v)}/></div>
   </Card><Card title="Demand and reuse"><div className="ba-grid">
   <Field label="Occupants" value={s.occupants} onChange={v=>put('occupants',v)}/><Field label="Daily use per person" unit="L" value={s.daily} onChange={v=>put('daily',v)}/>
   <Field label="Greywater share of demand" unit="%" value={s.greyFraction*100} onChange={v=>put('greyFraction',v/100)}/>
   <Field label="Treatment water recovery" unit="%" value={s.recovery*100} onChange={v=>put('recovery',v/100)}/>
   <Field label="Eligible non-potable share" unit="%" value={s.reuseFraction*100} onChange={v=>put('reuseFraction',v/100)}/></div>
   </Card><Card title="Monthly rainfall" subtitle="Enter a monthly depth for each month. Enter zero for a confirmed dry month."><div className="ba-grid ba-rain">{MONTHS.map((m,i)=><Field key={m} label={m} unit="mm" value={s.rainfall[i]} min={0} onChange={v=>set(p=>({...p,rainfall:p.rainfall.map((a,j)=>j===i?v:a)}))}/>)}</div>
   <label className="ba-field">Rainfall source<input type="text" placeholder="Station or dataset and year" value={origin} onChange={e=>setOrigin(e.target.value)}/></label>
   <div className="ba-tools"><button onClick={()=>{set(p=>({...p,rainfall:[0,0,0,0,25,75,150,100,50,0,0,0]}));setOrigin('Synthetic rainfall exercise, independent of location');}}>Load illustrative exercise</button></div></Card>
   <Card title="Water balance">{res.error&&<p className="ba-alert" role="status">{s.rainfall.some(v=>!Number.isFinite(v))?'Complete the rainfall series to calculate storage and make-up water.':res.error}</p>}
   {r&&<><div className="ba-metrics"><MetricTile name="Gross annual demand" value={f(r.demand,0)} unit="L"/><MetricTile name="Rain used" value={f(r.rainUsed,0)} unit="L"/><MetricTile name="Greywater reused" value={f(r.reuse,0)} unit="L"/><MetricTile name="External supply needed" value={f(r.deficit,0)} unit="L"/><MetricTile name="Tank overflow" value={f(r.overflow,0)} unit="L"/><MetricTile name="Year-end storage" value={f(r.closing,0)} unit="L"/></div>
   <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 540 145" role="img" aria-label="Monthly closing storage as fraction of tank capacity"><line x1="34" x2="522" y1="108" y2="108" stroke="var(--ba-line)"/>{r.months.map((m,i)=>{const h=s.capacity>0?76*m.closing/s.capacity:0;return <g key={m.month}><rect x={38+i*40} y={107-h} height={Math.max(0,h)} width="21" rx="3" fill="var(--ba-accent)"><title>{m.month} · {f(m.closing)} L</title></rect><text x={48+i*40} y="127" textAnchor="middle">{m.month}</text></g>})}<text x="34" y="21">Storage · 0–{f(s.capacity)} L</text></svg></figure>
   <div className="ba-scroll"><table><thead><tr>{['Month','Opening (L)','Rain in','Demand','Reuse','Rain used','Overflow','External supply','Closing'].map(a=><th key={a}>{a}</th>)}</tr></thead><tbody>{r.months.map(m=><tr key={m.month}><td>{m.month}</td>{[m.opening,m.harvest,m.demand,m.reuse,m.rainUsed,m.overflow,m.deficit,m.closing].map((n,i)=><td key={i}>{f(n,0)}</td>)}</tr>)}</tbody></table></div>
   <p className="ba-note">Effective catchment is {f(r.effective)} m². Opening storage {f(s.initial)} L + harvest {f(r.harvest)} L = rain used {f(r.rainUsed)} L + overflow {f(r.overflow)} L + closing storage {f(r.closing)} L.</p>
   <details><summary>Method and water-use boundaries</summary><ul className="ba-list">{sources.map(a=><li key={a}>{a}</li>)}</ul></details>
   <div className="ba-tools"><button onClick={()=>download('monthly-water-balance.csv',detailsToCsv([['Month','Opening L','Harvest L','Gross demand L','Reused L','Rain used L','Overflow L','External supply L','Closing L'],...r.months.map(m=>[m.month,m.opening,m.harvest,m.demand,m.reuse,m.rainUsed,m.overflow,m.deficit,m.closing])]),'text/csv')}><Download size={16}/>Monthly CSV</button></div>
   <Actions onSave={onSave} snapshot={{title:'Monthly water balance',inputs:{...s,rainfallSource:origin},results:{'Annual demand (L)':r.demand,'Harvest (L)':r.harvest,'Reuse (L)':r.reuse,'Rain used (L)':r.rainUsed,'External make-up (L)':r.deficit,'Overflow (L)':r.overflow,'Closing storage (L)':r.closing},assumptions:sources,createdAt:''}}/></>}</Card></>;
}
