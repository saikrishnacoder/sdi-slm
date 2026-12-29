'use client';
import {useState} from 'react';
import {Download,Upload} from 'lucide-react';
import {parseSimulation,type SimulationData} from '../../lib/analysis/imports';
import type {AnalysisProps} from '../../lib/analysis/models';
import {Actions,Card,MetricTile,detailsToCsv,download,f} from './common';
export function SimulationPanel({onSave}:AnalysisProps) {
 const [data,setData]=useState<SimulationData|null>(null),[error,setError]=useState(''),[series,setSeries]=useState(0),[engine,setEngine]=useState('EnergyPlus'),[notes,setNotes]=useState(''),[page,setPage]=useState(0);
 async function load(file:File) {try {if(file.size>25_000_000)throw new Error('Choose a simulation results CSV under 25 MB.');setData(parseSimulation(await file.text(),file.name));setPage(0);setSeries(0);setError('');}catch(e){setError(e instanceof Error?e.message:'Unable to read the file.');}}
 const values=data?.data.map(row=>row[series])??[], available=values.filter((v):v is number=>v!==null);
 const low=available.reduce((a,v)=>Math.min(a,v),Infinity),high=available.reduce((a,v)=>Math.max(a,v),-Infinity),mean=available.length?available.reduce((a,v)=>a+v,0)/available.length:null;
 const x=(i:number)=>58+470*i/Math.max(1,values.length-1),y=(v:number)=>high===low?85:153-(v-low)/(high-low)*118;
 const segments:string[]=[];let line='';const step=Math.max(1,Math.ceil(values.length/720));
 for(let i=0;i<values.length;i+=step) {
   const slice=values.slice(i,i+step), valid=slice.map((v,j)=>({v,i:i+j})).filter((p):p is {v:number;i:number}=>p.v!==null);
   if(!valid.length){if(line)segments.push(line);line='';continue;}
   const extreme=[valid[0],valid.reduce((a,b)=>a.v<b.v?a:b),valid.reduce((a,b)=>a.v>b.v?a:b),valid[valid.length-1]].sort((a,b)=>a.i-b.i);
   for(const p of extreme)line+=x(p.i)+','+y(p.v)+' ';
   if(valid.length<slice.length){segments.push(line);line='';}
 }
 if(line)segments.push(line);
 return <><Card title="Simulation result import" subtitle="Inspect externally generated time series or scenario results. Include units in each result-column header.">
 <div className="ba-grid"><label className="ba-field">Generating engine<select value={engine} onChange={e=>setEngine(e.target.value)}>{['EnergyPlus','OpenStudio / EnergyPlus','Radiance','Ladybug Tools / Honeybee','Other external model'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="ba-field">Run or scenario reference<input type="text" value={notes} placeholder="Version, weather file and model identifier" onChange={e=>setNotes(e.target.value)}/></label></div>
 <div className="ba-tools"><label className="ba-file"><Upload size={16}/>Import results CSV<input type="file" accept=".csv,text/csv" onChange={e=>{const file=e.target.files?.[0];if(file)void load(file);e.target.value='';}}/></label><button onClick={()=>download('simulation-results-template.csv','Time,Zone air temperature (°C),Cooling electricity (kWh)\r\n','text/csv')}><Download size={16}/>CSV template</button></div>
 <p className="ba-note">The first column is the time or scenario label. Additional numeric columns are available to plot. Blank numeric cells stay missing.</p>{error&&<p className="ba-alert" role="alert">{error}</p>}</Card>
 {data&&<Card title="Imported results" subtitle={data.name}><label className="ba-field">Result series<select value={series} onChange={e=>{setSeries(Number(e.target.value));setPage(0);}}>{data.columns.map((c,i)=><option value={i} key={i}>{c}</option>)}</select></label>
 <div className="ba-metrics"><MetricTile name="Valid observations" value={f(available.length,0)}/><MetricTile name="Minimum" value={f(low,3)}/><MetricTile name="Mean" value={f(mean,3)}/><MetricTile name="Maximum" value={f(high,3)}/></div>
 <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 555 193" role="img" aria-label={'Imported series '+data.columns[series]}>{[0,.5,1].map(t=><g key={t}><line x1="58" x2="529" y1={35+t*118} y2={35+t*118} stroke="var(--ba-line)"/><text x="52" y={39+t*118} textAnchor="end">{f(high-t*(high-low))}</text></g>)}{segments.map((s,i)=><polyline key={i} points={s} stroke="var(--ba-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round"/>)}{values.length===1&&values[0]!==null&&<circle cx={x(0)} cy={y(values[0])} r="3" fill="var(--ba-accent)"/>}<text x="58" y="179">{data.labels[0].slice(0,26)}</text><text x="529" y="179" textAnchor="end">{data.labels.at(-1)?.slice(0,26)}</text></svg><figcaption>{data.columns[series]} · Row order from the imported file. The plotted trace retains local extremes in large series.</figcaption></figure>
 <details><summary>Browse observations</summary><div className="ba-scroll"><table><thead><tr><th>Time or scenario</th><th>{data.columns[series]}</th></tr></thead><tbody>{data.data.slice(page*24,page*24+24).map((row,i)=><tr key={i}><td>{data.labels[page*24+i]}</td><td>{f(row[series],4)}</td></tr>)}</tbody></table></div><div className="ba-tools"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1} of {Math.ceil(data.data.length/24)}</span><button disabled={(page+1)*24>=data.data.length} onClick={()=>setPage(p=>p+1)}>Next</button></div></details>
 <button onClick={()=>download('selected-simulation-series.csv',detailsToCsv([['Time or scenario',data.columns[series]],...data.data.map((row,i)=>[data.labels[i],row[series]])]),'text/csv')}><Download size={16}/>Export selected series</button>
 <Actions onSave={onSave} snapshot={{title:'Imported simulation result',inputs:{file:data.name,engine,runReference:notes,series:data.columns[series]},results:{'Valid observations':available.length,'Minimum':low,'Arithmetic mean':mean??'Missing','Maximum':high},assumptions:['Externally generated results. Verification and model provenance are supplied by the user. Mean is unweighted across valid records.'],createdAt:''}}/></Card>}</>;
}
