import { MONTHS, within } from './models';

export function csvRows(raw: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false;
  const content = raw.replace(/^\uFEFF/, '');
  for (let i=0;i<content.length;i++) {
    const ch=content[i];
    if (ch==='"') {
      if (quoted && content[i+1]==='"') { field+='"'; i++; } else quoted=!quoted;
    } else if (ch===',' && !quoted) { row.push(field.trim()); field=''; }
    else if ((ch==='\n' || ch==='\r') && !quoted) {
      if (ch==='\r' && content[i+1]==='\n') i++;
      row.push(field.trim()); if (row.some(Boolean)) rows.push(row);
      row=[]; field='';
    } else field+=ch;
  }
  if (quoted) throw new Error('A quoted CSV field is missing its closing quote.');
  row.push(field.trim()); if (row.some(Boolean)) rows.push(row); return rows;
}
function optional(raw: string | undefined, low=-Infinity, high=Infinity): number | null {
  if (raw===undefined || !raw.trim()) return null;
  const n=Number(raw); return Number.isFinite(n) && n >= low && n <= high ? n : null;
}
export const weatherMetrics = {
  temp:{name:'Dry-bulb temperature',unit:'°C'}, rh:{name:'Relative humidity',unit:'%'},
  rain:{name:'Liquid precipitation',unit:'mm'}, solar:{name:'Global horizontal irradiation',unit:'kWh/m²'},
  wind:{name:'Wind speed',unit:'m/s'}, hdd:{name:'Heating degree days',unit:'K·day'},
  cdd:{name:'Cooling degree days',unit:'K·day'}
};
export type Metric=keyof typeof weatherMetrics;
export type MonthlyWeather={month:number; records:number} & Record<Metric,number|null>;
export interface ClimateData { source:string; kind:'Monthly CSV'|'Hourly EPW'; months:MonthlyWeather[];
  windRose:number[]; calm:number; observedWind:number; notes:string[];
  latitude?:number; longitude?:number; timezoneOffset?:number; station?:string;
}
const blank=(month:number):MonthlyWeather=>({month,records:0,temp:null,rh:null,rain:null,solar:null,wind:null,hdd:null,cdd:null});
const normalize=(x:string)=>x.trim().toLowerCase().replace(/[\s-]/g,'_');
export const weatherHeader='month,temp_c,rh_pct,rain_mm,ghi_kwh_m2,wind_m_s,hdd_kday,cdd_kday';
export function parseDailyRain(raw:string): {rainfall:number[]; dailyRain:number[][]; year:number} {
  const rows=csvRows(raw), header=rows[0]?.map(normalize)??[], dateCol=header.indexOf('date'),rainCol=header.indexOf('rain_mm');
  if(dateCol<0 || rainCol<0) throw new Error('Daily CSV needs date and rain_mm columns.');
  const obs=new Map<string,number>();
  for(const row of rows.slice(1)) {
    const date=row[dateCol], value=optional(row[rainCol],0);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||value===null||obs.has(date)) throw new Error('Supply a unique ISO date and nonnegative rain depth for every day.');
    obs.set(date,value);
  }
  if(!obs.size) throw new Error('The rainfall file has no observations.');
  const first=Array.from(obs.keys()).sort()[0],year=Number(first.slice(0,4));
  const start=Date.UTC(year,0,1),end=Date.UTC(year+1,0,1);
  const dailyRain=Array.from({length:12},()=>[] as number[]);
  if(obs.size!==(end-start)/86400000) throw new Error('Daily rainfall must cover one entire calendar year. Include measured zero-rainfall days.');
  for(let d=start;d<end;d+=86400000) {
    const day=new Date(d),v=obs.get(day.toISOString().slice(0,10));
    if(v===undefined) throw new Error('The daily rainfall file has a missing or invalid date.');
    dailyRain[day.getUTCMonth()].push(v);
  }
  return {year,dailyRain,rainfall:dailyRain.map(values=>values.reduce((sum,n)=>sum+n,0))};
}
export function parseWeather(raw:string, name:string, base=18):ClimateData {
  within(base,'Degree-day base',-40,50);
  const rows=csvRows(raw); if (rows.length<2) throw new Error('The file needs a header and weather observations.');
  const months=MONTHS.map((_,i)=>blank(i+1)), windRose=Array<number>(8).fill(0);
  if (rows[0][0].toUpperCase()!=='LOCATION') {
    const header=rows[0].map(normalize), monthCol=header.indexOf('month');
    const cols:Record<Metric,number>={temp:header.indexOf('temp_c'),rh:header.indexOf('rh_pct'),rain:header.indexOf('rain_mm'),
      solar:header.indexOf('ghi_kwh_m2'),wind:header.indexOf('wind_m_s'),hdd:header.indexOf('hdd_kday'),cdd:header.indexOf('cdd_kday')};
    if (monthCol<0 || Object.values(cols).every(x=>x<0)) throw new Error('Use a monthly weather CSV with the supplied column names, or an hourly EPW file.');
    const seen=new Set<number>();
    for (const row of rows.slice(1)) {
      const rawMonth=row[monthCol]?.trim()??'', month=/^\d{1,2}$/.test(rawMonth)?Number(rawMonth):MONTHS.findIndex(m=>m.toLowerCase()===rawMonth.slice(0,3).toLowerCase())+1;
      if (month<1 || month>12 || seen.has(month)) throw new Error('Provide one Jan–Dec or numeric 1–12 row per observed month.');
      seen.add(month); const m=months[month-1]; m.records=1;
      for (const key of Object.keys(cols) as Metric[]) {
        const cell=row[cols[key]];
        if (!cell?.trim()) continue;
        const n=optional(cell,key==='temp'?-100:0,key==='temp'?100:key==='rh'?100:Infinity);
        if (n===null) throw new Error('Invalid '+weatherMetrics[key].name+' in '+MONTHS[month-1]+'.');
        m[key]=n;
      }
    }
    if (!months.some(m=>(Object.keys(cols) as Metric[]).some(k=>m[k]!==null))) throw new Error('The CSV has no weather measurements.');
    return {source:name,kind:'Monthly CSV',months,windRose,calm:0,observedWind:0,notes:['CSV temperature, humidity and wind are monthly means. Rain, irradiation and supplied degree days are monthly totals. Empty fields remain missing.']};
  }
  const dataIndex=rows.findIndex(r=>r[0].trim().toUpperCase()==='DATA PERIODS');
  if (dataIndex<0 || Number(rows[dataIndex][2])!==1) throw new Error('This importer requires a valid hourly EPW with one record per hour.');
  const loc=rows[0], latitude=optional(loc[6],-90,90), longitude=optional(loc[7],-180,180), timezoneOffset=optional(loc[8],-14,14);
  if (latitude===null || longitude===null || timezoneOffset===null) throw new Error('Invalid EPW station coordinates or timezone.');
  type Key='temp'|'rh'|'rain'|'solar'|'wind';
  const aggregate=months.map(()=>({sums:{temp:0,rh:0,rain:0,solar:0,wind:0},counts:{temp:0,rh:0,rain:0,solar:0,wind:0}}));
  const daily=new Map<string, {month:number; count:number; sum:number}>();
  const hoursSeen=new Set<string>(); let calm=0,observedWind=0,skippedRain=0;
  for (const [i,row] of rows.slice(dataIndex+1).entries()) {
    const month=Number(row[1]), day=Number(row[2]), hour=Number(row[3]);
    if (row.length<22 || !Number.isInteger(month)||month<1||month>12||!Number.isInteger(day)||day<1||day>[31,29,31,30,31,30,31,31,30,31,30,31][month-1]||!Number.isInteger(hour)||hour<1||hour>24) {
      throw new Error('Invalid hourly EPW date or row width on data row '+(i+1)+'.');
    }
    const stamp=[month,day,hour].join('-'); if (hoursSeen.has(stamp)) throw new Error('Repeated month/day/hour found. Import one weather year at a time.');
    hoursSeen.add(stamp); const m=months[month-1], bucket=aggregate[month-1]; m.records++;
    const temp=optional(row[6],-90,70),rh=optional(row[8],0,100),solar=optional(row[13],0,9998),wind=optional(row[21],0,40),dir=optional(row[20],0,360);
    const depth=optional(row[33],0,998.99),duration=optional(row[34],0,98.99);
    const rain=depth===0 ? 0 : duration===1 ? depth : null;
    if (depth!==null && depth>0 && rain===null) skippedRain++;
    const fields:Record<Key,number|null>={temp,rh,solar,wind,rain};
    for (const key of Object.keys(fields) as Key[]) {
      const v=fields[key]; if (v===null) continue;
      bucket.sums[key]+=v; bucket.counts[key]++;
    }
    if (wind!==null && (wind===0||dir!==null)) {
      observedWind++; if (wind===0) calm++; else if (dir!==null) windRose[Math.floor(((dir+22.5)%360)/45)]++;
    }
    if (temp!==null) {
      const k=month+'-'+day, d=daily.get(k)??{month,count:0,sum:0};
      d.count++;d.sum+=temp;daily.set(k,d);
    }
  }
  if (!hoursSeen.size) throw new Error('The EPW has no hourly observations.');
  months.forEach((m,i)=>{
    const {counts,sums}=aggregate[i]; if (!m.records) return;
    for (const key of ['temp','rh','wind'] as const) m[key]=counts[key] ? sums[key]/counts[key] : null;
    // A partial month has no monthly total, even when all supplied hours have values.
    const expected=[744,672,744,720,744,720,744,744,720,744,720,744][i]+(i===1&&hoursSeen.has('2-29-1')?24:0);
    if (m.records===expected) {
      if (counts.solar===expected) m.solar=sums.solar/1000;
      if (counts.rain===expected) m.rain=sums.rain;
      if (counts.temp===expected) {
        const ds=Array.from(daily.values()).filter(d=>d.month===i+1 && d.count===24);
        if (ds.length===expected/24) {
          m.hdd=ds.reduce((a,d)=>a+Math.max(0,base-d.sum/24),0);
          m.cdd=ds.reduce((a,d)=>a+Math.max(0,d.sum/24-base),0);
        }
      }
    }
  });
  if (!aggregate.some(a=>Object.values(a.counts).some(n=>n>0))) throw new Error('The hourly rows contain no supported measurements.');
  return {source:name,kind:'Hourly EPW',station:loc[1],latitude,longitude,timezoneOffset,months,windRose,calm,observedWind,
    notes:['Monthly means use available observations. Totals require complete months. Missing sentinel values are excluded.',
      'Degree days use the daily mean of 24 valid temperatures and a '+base+' °C base.',
      ...(skippedRain?['Multi-hour or unspecified precipitation accumulations were excluded to prevent repeated counting.']:[])]};
}

export interface SimulationData { name:string; labels:string[]; columns:string[]; data:(number|null)[][] }
export function parseSimulation(raw:string, name:string):SimulationData {
  const rows=csvRows(raw); if(rows.length<2||rows[0].length<2) throw new Error('Use a CSV with a time or scenario label followed by numeric result columns.');
  const header=rows[0], body=rows.slice(1);
  if(body.some(r=>r.length!==header.length)) throw new Error('Each row must have the same number of fields as the header.');
  const numericCols=header.map((label,i)=>({label,i})).filter(({i})=>i>0 && body.some(r=>optional(r[i])!==null) && body.every(r=>!r[i]||optional(r[i])!==null));
  if (!numericCols.length) throw new Error('No numeric result series found. Leave unavailable values blank.');
  if (numericCols.some(c=>!c.label.trim())) throw new Error('Add a header and units for each result series.');
  return { name,labels:body.map(r=>r[0]),columns:numericCols.map(c=>c.label),data:body.map(r=>numericCols.map(c=>optional(r[c.i]))) };
}

export function humidityRatio(temperature:number,rh:number,pressure:number):number|null {
  // Magnus approximation over liquid water; limited chart domain.
  if (temperature<0 || temperature>50 || rh<0 || rh>100 || pressure<50 || pressure>120) return null;
  const pv = 0.61094*Math.exp(17.625*temperature/(temperature+243.04))*rh/100;
  return 1000*0.62198*pv/(pressure-pv);
}
