import type { Challenge } from '@/lib/learning/challenges';

type DiagramProps = { moduleId: string; challenge: Challenge; first: number; second: number };

function Roof({ capacity }: { capacity: number }) {
  const panels = Math.round(capacity / 5);
  return <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path className="diagram-building" d="M26 52 70 26l119 25-45 30zM26 52v28l118 30V81m0 29 45-30V51"/>
    <g transform="matrix(1.5,.33,-.92,.57,72,32)" strokeWidth="1">
      {Array.from({length:12},(_,i)=><rect key={i} x={(i%4)*17} y={Math.floor(i/4)*12} width="15" height="10" className={i<panels?'diagram-active':'diagram-inactive'}/>)}
    </g>
    <path d="m38 69 90 23m-72-19v12m20-7v12m20-7v12m20-7v12" fill="none"/>
  </g>;
}

function Shade({ height, depth }: { height:number; depth:number }) {
  const x=67,y=22,windowHeight=height*32,extension=depth*32,shadow=Math.min(windowHeight,extension*Math.tan(55*Math.PI/180));
  return <g strokeWidth="2">
    <path d={`M${x-8} 12V108H158`} fill="none" stroke="currentColor"/>
    <rect x={x} y={y} width="7" height={windowHeight} className="diagram-glass"/>
    <rect x={x} y={y} width="7" height={shadow} className="diagram-active"/>
    <path d={`M${x} ${y}h${extension+7}`} stroke="currentColor" strokeWidth="4"/>
    <path d={`M${x+extension+32} ${y-30}L${x+extension+7} ${y}L${x+7} ${y+extension*Math.tan(55*Math.PI/180)}`} stroke="#ffcb78" strokeDasharray="4 3" fill="none"/>
    <circle cx="161" cy="22" r="9" fill="var(--accent)"/>
  </g>;
}

function Tank({ fraction }: { fraction:number }) {
  const height=64*Math.min(1,Math.max(0,fraction));
  return <g stroke="currentColor" strokeWidth="2">
    <path d="M35 20h32v19M59 32l8 8 8-8" fill="none"/>
    <rect x="86" y={91-height} width="86" height={height} className="diagram-water"/>
    <path d="M82 23v72h94V23M82 24h94" fill="none"/>
    {[36,49,62,75,88].map(y=><path key={y} d={`M177 ${y}h8`} fill="none"/>)}
  </g>;
}

export function ChallengeDiagram({ moduleId, challenge, first, second }:DiagramProps) {
  const [a,b]=challenge.decisions, av=a.options[first][1],bv=b.options[second][1];
  let detail;
  let caption: string;
  if (challenge.figure === 'solar') {
    detail = <Roof capacity={bv} />;
    caption = bv + ' kWp · each tile represents 5 kWp';
  } else if (challenge.figure === 'shade') {
    detail = <Shade height={av} depth={bv} />;
    caption = av + ' m window · ' + bv + ' m projection';
  }
  else if(challenge.figure==='tank') {
    const fraction=moduleId==='water'?Math.min(av*70*.8,bv)/bv:Math.max(0,av-bv)/av;
    detail=<Tank fraction={fraction}/>;
    caption = moduleId === 'water' ? 'Tank fill after the storm' : 'Water remaining after one day';
  } else if (moduleId === 'indoor-air-quality' || moduleId === 'embodied-carbon') {
    const count = moduleId === 'indoor-air-quality' ? av : av / 5;
    const columns = moduleId === 'indoor-air-quality' ? 9 : 6;
    detail = <g>{Array.from({length: count}, (_, i) => <circle key={i} cx={105 + (i % columns - (columns - 1) / 2) * 14} cy={35 + Math.floor(i / columns) * 14} r="4.5" className="diagram-active" />)}</g>;
    caption = moduleId === 'indoor-air-quality' ? av + ' occupants · ' + bv + ' L/s supply' : 'Each dot represents 5 kg/m² of material';
  } else if (challenge.figure === 'section') {
    detail = <g stroke="currentColor" strokeWidth="1.8"><path d="m65 40 72-24 0 65-72 24z" className="diagram-building"/><path d="m65 40-8-5 72-24 8 5m-80 19v65l8 5" className="diagram-glass"/>
      {[0,1,2,3,4].map(i => <path key={i} d={`m66 ${52+i*11} 70-24`} strokeDasharray={first===1?'3 4':undefined}/>)}
      {first===2 && <path d="m77 44 73-24v65l-73 24z" className="diagram-active"/>}</g>;
    caption = 'Wall transmittance · ' + av + ' W/(m²·K)';
  } else if (challenge.figure === 'room') {
    detail = <g stroke="currentColor" fill="none" strokeWidth="2"><path d="M30 92h154M40 89V23h122v66M109 26v56h49V26m-24 0v55m-22-27h44"/>
      <circle cx="77" cy="47" r="7" className="diagram-glass"/><path d="M72 57v19h18l6 15M61 60v22h23m-17 0v9"/>
      <path d="M117 32h11v15h-11zm22 0h11v15h-11z" fill={bv>26?'#ffc470':'#85dece'} stroke="none"/></g>;
    caption = 'Surrounding surfaces · ' + bv + ' °C';
  } else {
    const isPlant = moduleId === 'mechanical-hvac';
    const value = isPlant ? 30 / av + bv : bv * 100;
    const limit = isPlant ? 12 : 100;
    const angle = Math.PI * (1 - value / limit);
    detail = <g fill="none" strokeWidth="6" strokeLinecap="round"><path d="M48 88a57 57 0 0 1 114 0" stroke="#587d87"/>
      <path d="M48 88a57 57 0 0 1 114 0" pathLength="100" strokeDasharray={String(value/limit*100)+' 100'} stroke="#88e1be"/>
      <path d={`M105 88L${105+43*Math.cos(angle)} ${88-43*Math.sin(angle)}`} stroke="#ffcb78" strokeWidth="3"/><circle cx="105" cy="88" r="4" fill="#ffcb78"/></g>;
    caption = isPlant ? value + ' kW total plant power' : value + '% of forecast savings';
  }
  return <figure className="challenge-diagram"><svg viewBox="0 0 210 120" aria-hidden="true">{detail}</svg><figcaption>{caption}</figcaption></figure>;
}
