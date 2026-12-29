type Unit={name:string; scale:number;offset?:number};
const groups:Unit[][]=[
 [{name:'m²',scale:1},{name:'ft²',scale:0.09290304}],
 [{name:'m³',scale:1},{name:'L',scale:0.001},{name:'ft³',scale:0.028316846592}],
 [{name:'m',scale:1},{name:'mm',scale:0.001},{name:'ft',scale:0.3048}],
 [{name:'kW',scale:1},{name:'W',scale:0.001},{name:'TR',scale:3.51685284}],
 [{name:'kWh',scale:1},{name:'MWh',scale:1000},{name:'MJ',scale:1/3.6}],
 [{name:'m³/s',scale:1},{name:'L/s',scale:0.001},{name:'m³/h',scale:1/3600},{name:'cfm',scale:0.00047194745}],
 [{name:'°C',scale:1},{name:'°F',scale:5/9,offset:-32*5/9},{name:'K absolute',scale:1,offset:-273.15}],
 [{name:'kg',scale:1},{name:'t',scale:1000},{name:'lb',scale:0.45359237}]
];
export function alternatives(unit:string){return groups.find(g=>g.some(u=>u.name===unit))?.map(u=>u.name)??[unit]}
export function convert(value:number,from:string,to:string){if(from===to)return value;const g=groups.find(g=>g.some(u=>u.name===from)&&g.some(u=>u.name===to));if(!g)throw Error('Incompatible units');const a=g.find(u=>u.name===from)!,b=g.find(u=>u.name===to)!;return (value*a.scale+(a.offset??0)-(b.offset??0))/b.scale}
