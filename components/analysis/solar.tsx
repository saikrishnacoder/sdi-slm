'use client';
import {useState} from 'react';
import {MapPin} from 'lucide-react';
import {solarPosition,shade,type AnalysisProps} from '../../lib/analysis/models';
import {Actions,Card,Field,MetricTile,Safe,f} from './common';
const solarSource='https://gml.noaa.gov/grad/solcalc/solareqns.PDF';
export function SolarPanel({project,onSave}:AnalysisProps) {
 const [lat,setLat]=useState<number|null>(project?.latitude??null),[lon,setLon]=useState<number|null>(project?.longitude??null),[offset,setOffset]=useState<number|null>(project?.timezoneOffset??null);
 const [date,setDate]=useState('2026-06-21'),[time,setTime]=useState('12:00'),[wall,setWall]=useState(project?.orientation??180),[depth,setDepth]=useState(.9),[height,setHeight]=useState(1.8);
 const res=Safe(()=>{
   if(lat===null||lon===null||offset===null||!time) throw new Error('Enter site coordinates, local UTC offset and time, or load the sample site.');
   const [h,m]=time.split(':').map(Number),sun=solarPosition(lat,lon,offset,date,h+m/60),sh=shade(sun.altitude,sun.azimuth,wall,depth,height);
   const projectPoint=(alt:number,az:number)=>{const r=86*(90-alt)/90,angle=az*Math.PI/180;return [145+r*Math.sin(angle),112-r*Math.cos(angle)];};
   const points=Array.from({length:145},(_,i)=>solarPosition(lat,lon,offset,date,i/6)).filter(s=>s.altitude>=0).map(s=>projectPoint(s.altitude,s.azimuth));
   return {sun,sh,point:projectPoint(sun.altitude,sun.azimuth),points};
 });
 const r=res.value,assumptions=['NOAA approximate solar position, north-clockwise azimuth and east-positive longitude. Time uses the given civil UTC offset. Refraction and terrain are excluded.',
   'Shading is geometric for an infinitely wide horizontal overhang flush with the window head on a vertical façade. Diffuse light and side fins are excluded.'];
 return <><Card title="Site and solar geometry" subtitle="Calculate the sun’s position from coordinates and the local clock.">
 <div className="ba-grid"><Field label="Latitude" unit="°N" value={lat} onChange={v=>setLat(Number.isFinite(v)?v:null)}/><Field label="Longitude" unit="°E" value={lon} onChange={v=>setLon(Number.isFinite(v)?v:null)}/><Field label="UTC offset" unit="h" value={offset} onChange={v=>setOffset(Number.isFinite(v)?v:null)}/>
 <label className="ba-field">Local date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="ba-field">Local time<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label></div>
 <div className="ba-tools"><button onClick={()=>{setLat(17.385);setLon(78.487);setOffset(5.5);}}><MapPin size={15}/>Use Hyderabad sample site</button></div>
 </Card><Card title="Façade shading" subtitle="Rotate a vertical façade and resize its overhang to see the direct-beam shadow."><div className="ba-grid">
 <Field label="Façade azimuth" value={wall} unit="°" onChange={setWall}/><Field label="Overhang depth" value={depth} unit="m" onChange={setDepth}/><Field label="Window height" value={height} unit="m" onChange={setHeight}/></div>
 {res.error&&<p className="ba-note" role="status">{res.error}</p>}
 {r&&<><div className="ba-split"><figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 290 224" role="img" aria-label="Polar sun path with north at the top and horizon on the outer ring">
 {[86,57.33,28.66].map(radius=><circle key={radius} cx="145" cy="112" r={radius} stroke="var(--ba-line)" fill="none"/>)}
 <path d="M59 112h172m-86-86v172" fill="none" stroke="var(--ba-line)"/>
 <text x="145" y="18" textAnchor="middle">N</text><text x="244" y="116">E</text><text x="145" y="215" textAnchor="middle">S</text><text x="36" y="116">W</text>
 <polyline points={r.points.map(p=>p.join(',')).join(' ')} fill="none" stroke="#ba7d39" strokeWidth="2.4"/>
 {r.sun.altitude>0&&<circle cx={r.point[0]} cy={r.point[1]} r="6.5" fill="#e5aa43" stroke="#78521f"/>}
 <line x1="145" x2={145+66*Math.sin(wall*Math.PI/180)} y1="112" y2={112-66*Math.cos(wall*Math.PI/180)} stroke="var(--ba-accent)" strokeWidth="3"/>
 </svg><figcaption>Sun path on {date}. The teal radius points out from the façade.</figcaption></figure>
 <figure className="ba-figure"><svg className="ba-plot" viewBox="0 0 290 224" role="img" aria-label="Window section with sunlit and shaded portions">
 <text x="18" y="23">WINDOW SECTION</text>
 <path d="M93 44v142" stroke="#799199" strokeWidth="12"/>
 <rect x="90" y="55" width="8" height="115" fill={r.sh.onFacade?'#e9bf75':'#8fbbb3'}/>
 <rect x="90" y="55" width="8" height={115*(r.sh.fraction??1)} fill="#4f8c86"/>
 <line x1="93" x2={93+Math.min(130,115*depth/height)} y1="52" y2="52" stroke="#345456" strokeWidth="6"/>
 {r.sh.onFacade&&depth>0&&<path d={'M'+(93+Math.min(130,115*depth/height))+' 55L93 '+(55+115*(r.sh.fraction??0))} stroke="#a87336" strokeDasharray="4 4" fill="none"/>}
 <text x="116" y="191">{r.sh.onFacade?f((r.sh.fraction??0)*100)+'% shaded':'No direct beam'}</text>
 </svg><figcaption>Schematic section. The green segment lies in the overhang shadow.</figcaption></figure></div>
 <div className="ba-metrics"><MetricTile name="Solar altitude" value={f(r.sun.altitude)} unit="°"/><MetricTile name="Solar azimuth" value={f(r.sun.azimuth)} unit="°"/><MetricTile name="Vertical profile angle" value={f(r.sh.profile)} unit="°"/><MetricTile name="Shaded height" value={f(r.sh.onFacade?r.sh.span:null,2)} unit="m"/></div>
 <details><summary>Solar conventions and method</summary><ul className="ba-list">{assumptions.map(a=><li key={a}>{a}</li>)}</ul><a href={solarSource} target="_blank" rel="noreferrer">NOAA solar position equations</a></details>
 <Actions onSave={onSave} snapshot={{title:'Solar geometry and façade shading',inputs:{latitude:lat,longitude:lon,utcOffset:offset,date,time,facadeAzimuth:wall,projection:depth,height},results:{'Solar altitude (°)':r.sun.altitude,'Solar azimuth (°)':r.sun.azimuth,'Direct beam on façade':r.sh.onFacade?'Yes':'No','Shaded window fraction':r.sh.fraction??'No direct beam'},assumptions,createdAt:''}}/></>}
 </Card></>;
}
