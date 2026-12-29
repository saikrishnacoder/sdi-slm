import { z } from 'zod';
export const projectSchema=z.object({
 id:z.string(),name:z.string().trim().min(1),type:z.string(),partner:z.string(),location:z.string(),climate:z.string(),
 area:z.number().positive(),conditioned:z.number().nonnegative(),siteArea:z.number().nonnegative(),occupants:z.number().int().nonnegative(),floors:z.number().int().positive(),height:z.number().positive(),orientation:z.number().min(0).max(360),
 hours:z.number().min(0).max(8760), latitude:z.number().min(-90).max(90).nullable(),longitude:z.number().min(-180).max(180).nullable(),
 tariff:z.number().nonnegative().nullable(),waterTariff:z.number().nonnegative().nullable(),gridFactor:z.number().nonnegative().nullable(),budget:z.number().nonnegative().nullable(),life:z.number().int().positive(),wallArea:z.number().positive().nullable(),
 envelope:z.string(),windows:z.string(),hvac:z.string(),water:z.string(),materials:z.string(),
 zones:z.array(z.object({name:z.string(),floor:z.number().int().positive(),area:z.number().nonnegative()})),
 approved:z.record(z.string(),z.object({value:z.number(),runId:z.string(),source:z.string(),date:z.string()})).optional(),revision:z.number().int().nonnegative(),updated:z.string()
}).refine(p=>p.conditioned<=p.area,{message:'Conditioned area must fit within total floor area.'});
export type Project=z.infer<typeof projectSchema>;
export const newProject=():Project=>({id:crypto.randomUUID(),name:'',type:'Office',partner:'',location:'',climate:'Unspecified',area:1000,conditioned:800,siteArea:1000,occupants:50,floors:1,height:3,orientation:0,hours:2400,latitude:null,longitude:null,tariff:null,waterTariff:null,gridFactor:null,budget:null,life:30,wallArea:null,envelope:'',windows:'',hvac:'',water:'',materials:'',zones:[],revision:0,updated:new Date().toISOString()});
export type Saved={id:string;title:string;kind:'Calculation'|'Analysis';unit:string;value:number|null;calculatorId?:string;inputs:Record<string,unknown>;results:Record<string,unknown>;steps:string[];assumptions:string[];source:string;formula:string;projectId:string;revision:number;createdAt:string};
export type Material={id:string;name:string;density:number|null;k:number|null;heat:number|null;thickness:number|null;ef:number|null;cost:number|null;year:string;region:string;source:string;boundary:string};
export type Scenario={id:string;projectId:string;name:string;values:Record<string,number|null>;targets:Record<string,number|null>;source:string;date:string};
export type Boq={id:string;projectId:string;name:string;unit:string;qty:number;material:number;labour:number;equipment:number;source:string;date:string};
export type State={version:1;projects:Project[];active:string;saved:Saved[];scenarios:Scenario[];materials:Material[];boq:Boq[];bookmarks:string[];complete:string[];notes:Record<string,string>;highlights:string[];answers:Record<string,boolean>;theme:'light'|'dark';currency:'INR'|'lakh'|'crore'};
export const initial:State={version:1,projects:[],active:'',saved:[],scenarios:[],materials:[],boq:[],bookmarks:[],complete:[],notes:{},highlights:[],answers:{},theme:'light',currency:'INR'};
export function numberText(n:number){return new Intl.NumberFormat('en-IN',{maximumFractionDigits:Math.abs(n)>0 && Math.abs(n)<0.01?7:3}).format(n)}
export const metrics=[
 ['energy','Annual energy','kWh/yr'],['epi','Energy performance index','kWh/m²·yr'],['load','Cooling load','kW'],['renewable','Renewable generation','kWh/yr'],['water','Annual water demand','L/yr'],['harvest','Harvested rainwater','L/yr'],['carbon','Embodied carbon','kg CO₂e'],['operational','Operational carbon','kg CO₂e/yr'],['capex','Capital cost','INR'],['opex','Operating cost','INR/yr'],['lcc','Life-cycle cost','INR'],['comfort','Comfort hours','h/yr'],['autonomy','Water autonomy','days']
] as const;
