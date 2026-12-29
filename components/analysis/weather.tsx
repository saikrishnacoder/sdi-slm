'use client';
import { useId,useState } from 'react';
import { Upload,Download,MapPin } from 'lucide-react';
import { MONTHS,type AnalysisProps,type AnalysisProject } from '../../lib/analysis/models';
import {parseWeather,weatherMetrics,weatherHeader,humidityRatio,type ClimateData,type Metric} from '../../lib/analysis/imports';
import {Actions,Card,Field,MetricTile,detailsToCsv,download,f} from './common';

function ClimatePlot({data,metric}:{data:ClimateData;metric:Metric}) {
 const values=data.months.map(m=>m[metric]).filter((v):v is number=>v!==null);
 if(!values.length) return <p className="ba-note">This file has no complete observations for {weatherMetrics[metric].name.toLowerCase()}.</p>;
 const low=Math.min(0,...values),high=Math.max(low+1,...values),y=(v:number)=>160-125*(v-low)/(high-low);
 return <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 574 199" role="img" aria-label={'Monthly '+weatherMetrics[metric].name}>
 {[0,.5,1].map(fraction=>{const val=low+(high-low)*fraction;return <g key={fraction}><line x1="46" x2="562" y1={y(val)} y2={y(val)} stroke="var(--ba-line)"/><text x="40" y={y(val)+4} textAnchor="end">{f(val,1)}</text></g>})}
 {data.months.map((m,i)=>{const value=m[metric],x=57+i*42;return <g key={i}>{value!==null&&<rect x={x} y={Math.min(y(value),y(0))} width="23" height={Math.max(1,Math.abs(y(value)-y(0)))} rx="2" fill="var(--ba-accent)"><title>{MONTHS[i]} · {f(value,2)} {weatherMetrics[metric].unit}</title></rect>}<text x={x+11} y="184" textAnchor="middle">{MONTHS[i]}</text></g>})}
 <text x="48" y="21">{weatherMetrics[metric].unit}</text></svg><figcaption>{data.source} · Values are listed in the monthly data table.</figcaption></figure>;
}
function Rose({data}:{data:ClimateData}) {
 const dir=['N','NE','E','SE','S','SW','W','NW'],max=Math.max(1,...data.windRose);
 return <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 260 204" role="img" aria-label="Hourly wind-direction frequencies">
 {[22,44,66].map(r=><circle key={r} cx="130" cy="101" r={r} fill="none" stroke="var(--ba-line)"/>)}
 {dir.map((label,i)=>{const a=i*Math.PI/4,r=data.windRose[i]/max*66;return <g key={label}><line x1="130" y1="101" x2={130+r*Math.sin(a)} y2={101-r*Math.cos(a)} stroke="var(--ba-accent)" strokeWidth="12"><title>{label} · {data.windRose[i]} h</title></line><text x={130+85*Math.sin(a)} y={105-85*Math.cos(a)} textAnchor="middle">{label}</text></g>})}
 </svg><figcaption>Hourly counts by direction of origin. Outer ring = {max} observations. Calm hours = {data.calm}.</figcaption></figure>;
}
function Psychro({data}:{data:ClimateData}) {
 const [pressure,setPressure]=useState(101.325);const id=useId().replace(/[^A-Za-z0-9_-]/g,'');
 const x=(t:number)=>34+t*5,y=(w:number)=>148-w*4.5;
 const marks=data.months.filter(m=>m.temp!==null&&m.rh!==null);
 return <><Field label="Atmospheric pressure" unit="kPa" min={50} max={120} value={pressure} onChange={setPressure}/>
 {pressure>=50&&pressure<=120?<figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 312 186" role="img" aria-label="Psychrometric plot of monthly mean dry-bulb and relative humidity">
 <defs><clipPath id={id}><rect x="34" y="13" width="250" height="135"/></clipPath></defs>
 {[0,10,20,30].map(w=><g key={w}><line x1="34" x2="284" y1={y(w)} y2={y(w)} stroke="var(--ba-line)"/><text x="27" y={y(w)+4} textAnchor="end">{w}</text></g>)}
 <g clipPath={'url(#'+id+')'}>{[20,40,60,80,100].map(rh=><polyline key={rh} points={Array.from({length:51},(_,t)=>x(t)+','+y(humidityRatio(t,rh,pressure)??0)).join(' ')} fill="none" stroke={rh===100?'var(--ba-muted)':'var(--ba-line)'} />)}
 {marks.map(m=>{const w=humidityRatio(m.temp!,m.rh!,pressure);return w===null?null:<circle key={m.month} cx={x(m.temp!)} cy={y(w)} r="4" fill="var(--ba-accent)"><title>{MONTHS[m.month-1]} · {f(m.temp)} °C, {f(m.rh)}% RH, {f(w)} g/kg</title></circle>;})}</g>
 {[0,10,20,30,40,50].map(t=><text key={t} x={x(t)} y="165" textAnchor="middle">{t}</text>)}<text x="168" y="181" textAnchor="middle">Dry bulb (°C)</text></svg>
 <figcaption>Humidity ratio in g/kg of dry air. Curves show 20–100% RH. Dots use monthly mean temperature and RH within the plotted domain.</figcaption></figure>:<p className="ba-alert">Enter a pressure from 50 to 120 kPa.</p>}</>;
}
export function WeatherPanel({onSave,onLocation}:{onSave:AnalysisProps['onSave'];onLocation:(p:AnalysisProject)=>void}) {
 const [data,setData]=useState<ClimateData|null>(null),[error,setError]=useState(''),[base,setBase]=useState(18),[metric,setMetric]=useState<Metric>('temp'),[file,setFile]=useState<File|null>(null);
 async function run(file:File) {
   try { if(file.size>25_000_000) throw new Error('Select an EPW or CSV under 25 MB.');const res=parseWeather(await file.text(),file.name,base);setData(res);setFile(file);setError('');
     const first=(Object.keys(weatherMetrics) as Metric[]).find(k=>res.months.some(m=>m[k]!==null));if(first)setMetric(first);
   }catch(e){setError(e instanceof Error?e.message:'Unable to read the weather file.');}
 }
 const measures=data?.months.filter(m=>m.records>0)??[], temperatures=measures.filter(m=>m.temp!==null);
 const extremes=temperatures.length?[temperatures.reduce((a,b)=>a.temp!>b.temp!?a:b),temperatures.reduce((a,b)=>a.temp!<b.temp!?a:b)]:null;
 const total=(key:Metric)=>data&&data.months.every(m=>m[key]!==null)?data.months.reduce((a,m)=>a+(m[key]??0),0):null;
 return <><Card title="Weather dataset" subtitle="Import hourly EnergyPlus weather or a monthly CSV. File processing happens in your browser.">
 <div className="ba-grid"><Field label="Degree-day base for EPW" value={base} unit="°C" min={-40} max={50} onChange={setBase}/></div>
 <div className="ba-tools"><label className="ba-file"><Upload size={16}/>Import weather<input type="file" accept=".epw,.csv,text/csv,text/plain" onChange={e=>{const selected=e.target.files?.[0];if(selected)void run(selected);e.target.value='';}}/></label>
 <button onClick={()=>download('monthly-weather-template.csv',weatherHeader+'\r\n'+MONTHS.map((_,i)=>(i+1)+',,,,,,,').join('\r\n'),'text/csv')}><Download size={16}/>Blank CSV template</button>
 {file&&<button onClick={()=>void run(file)}>Recalculate file</button>}</div>
 <details><summary>Data format and aggregation</summary><p>Monthly CSV accepts one row per month. Provide any of the supported weather columns. Leave unavailable cells empty.</p><code>{weatherHeader}</code><p>Hourly EPW uses the LOCATION and DATA PERIODS headers. A complete month is required for irradiation, precipitation and degree-day totals. The CSV degree-day base comes from your dataset.</p><a href="https://energyplus.readthedocs.io/en/v26.2.0/auxiliary-programs/auxiliary-programs.html" target="_blank" rel="noreferrer">EnergyPlus weather file documentation</a></details>
 {error&&<p role="alert" className="ba-alert">{error}</p>}</Card>
 {data&&<><Card title={data.station??'Imported climate summary'} subtitle={data.source+' · '+data.kind}>
 <div className="ba-metrics"><MetricTile name="Observed months" value={String(measures.length)} unit="/ 12"/><MetricTile name="Warmest monthly mean" value={f(extremes?.[0].temp??null)} unit="°C"/><MetricTile name="Annual rainfall" value={f(total('rain'))} unit="mm"/><MetricTile name="Annual irradiation" value={f(total('solar'))} unit="kWh/m²"/></div>
 {data.latitude!==undefined&&<div><button onClick={()=>onLocation({latitude:data.latitude,longitude:data.longitude,timezoneOffset:data.timezoneOffset})}><MapPin size={15}/>Use station for solar analysis</button></div>}
 <label className="ba-field">Monthly chart<select value={metric} onChange={e=>setMetric(e.target.value as Metric)}>{(Object.keys(weatherMetrics) as Metric[]).map(k=><option key={k} value={k}>{weatherMetrics[k].name}</option>)}</select></label>
 <ClimatePlot data={data} metric={metric}/>{extremes&&<p>Use {MONTHS[extremes[0].month-1]}, the warmest observed mean at {f(extremes[0].temp)} °C, to explore seasonal shading. The coolest observed mean is {f(extremes[1].temp)} °C in {MONTHS[extremes[1].month-1]}.</p>}
 <details><summary>Monthly data and source notes</summary><div className="ba-scroll"><table><thead><tr><th>Month</th><th>Records</th>{(Object.keys(weatherMetrics) as Metric[]).map(k=><th key={k}>{weatherMetrics[k].name} ({weatherMetrics[k].unit})</th>)}</tr></thead><tbody>{data.months.map(m=><tr key={m.month}><td>{MONTHS[m.month-1]}</td><td>{m.records}</td>{(Object.keys(weatherMetrics) as Metric[]).map(k=><td key={k}>{f(m[k],2)}</td>)}</tr>)}</tbody></table></div><ul className="ba-list">{data.notes.map(n=><li key={n}>{n}</li>)}</ul></details>
 <div className="ba-tools"><button onClick={()=>download('weather-summary.csv',detailsToCsv([weatherHeader.split(','),...data.months.map(m=>[m.month,m.temp,m.rh,m.rain,m.solar,m.wind,m.hdd,m.cdd])]),'text/csv')}><Download size={16}/>Monthly CSV</button></div>
 <Actions onSave={onSave} snapshot={{title:'Climate dataset summary',inputs:{source:data.source,format:data.kind,station:data.station,coordinates:[data.latitude,data.longitude],degreeDayBase:data.kind==='Hourly EPW'?base:'From CSV',monthlyObservations:data.months},results:{'Observed months':measures.length,'Annual rainfall (mm)':total('rain')??'Incomplete series','Annual GHI (kWh/m²)':total('solar')??'Incomplete series'},assumptions:data.notes,createdAt:''}}/></Card>
 {data.observedWind>0&&<Card title="Wind rose"><Rose data={data}/></Card>}{measures.some(m=>m.temp!==null&&m.rh!==null)&&<Card title="Psychrometric chart"><Psychro data={data}/></Card>}</>}</>;
}
