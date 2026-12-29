'use client';
import { useId, useState, type ReactNode } from 'react';
import { Save, Download } from 'lucide-react';
import type { AnalysisProps, AnalysisSnapshot } from '../../lib/analysis/models';
export const f=(n:number | null, digits=1)=>n===null||!Number.isFinite(n)?'—':new Intl.NumberFormat('en-IN',{maximumFractionDigits:digits}).format(n);
export function Field({label,value,onChange,unit,min,max}:{label:string;value:number|null;onChange:(n:number)=>void;unit?:string;min?:number;max?:number}) {
  const id=useId(); return <label className="ba-field" htmlFor={id}><span>{label}</span><span className="ba-input"><input id={id} type="number" step="any" min={min} max={max} value={value===null || !Number.isFinite(value)?'':value} onChange={e=>onChange(e.target.value===''?NaN:Number(e.target.value))}/>{unit&&<small>{unit}</small>}</span></label>;
}
export function Card({title,children,subtitle,extra}:{title:string;subtitle?:string;children:ReactNode;extra?:ReactNode}) {
  return <section className="ba-card"><header><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{extra}</header>{children}</section>;
}
export function MetricTile({name,value,unit}:{name:string;value:string;unit?:string}) { return <div className="ba-tile"><span>{name}</span><strong>{value} {unit&&<small>{unit}</small>}</strong></div>; }
export function Safe<T>(fn:()=>T):{value:T;error:null}|{value:null;error:string} {
  try { return {value:fn(),error:null}; } catch(e) {return {value:null,error:e instanceof Error?e.message:'Check the inputs.'};}
}
export function download(name:string,content:string,type='application/json') {
  const url=URL.createObjectURL(new Blob([content],{type})); const a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function Actions({snapshot,onSave}:{snapshot:AnalysisSnapshot;onSave?:AnalysisProps['onSave']}) {
  const [notice,setNotice]=useState('');
  function save() { try {
    const stamped={...snapshot,createdAt:new Date().toISOString()};
    if(onSave) onSave(stamped);
    else {
      const key='sdi.analysis.saved.v1', existing=JSON.parse(localStorage.getItem(key)??'[]') as unknown;
      if(!Array.isArray(existing)) throw new Error('Invalid local analysis storage. Export the inputs instead.');
      localStorage.setItem(key,JSON.stringify([...existing,stamped]));
    }
    setNotice(onSave?'Analysis saved to workspace.':'Analysis saved on this browser.');
  }catch(e){setNotice(e instanceof Error?e.message:'Storage is unavailable. Use the JSON export.');} }
  return <div className="ba-actions"><button type="button" className="ba-primary" onClick={save}><Save size={16}/>Save analysis</button><button type="button" onClick={()=>download(snapshot.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.json',JSON.stringify({...snapshot,createdAt:new Date().toISOString()},null,2))}><Download size={16}/>Export JSON</button>{notice&&<span role="status">{notice}</span>}</div>;
}
export function Tabs<T extends string>({items,value,set}:{items:readonly T[];value:T;set:(v:T)=>void}) {
  return <div className="ba-tabs" aria-label="Analysis views">{items.map(item=><button type="button" aria-pressed={value===item} key={item} onClick={()=>set(item)}>{item}</button>)}</div>;
}
export function detailsToCsv(rows:(string|number|null)[][]) {
  return rows.map(row=>row.map(cell=>'"'+String(cell??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
}
