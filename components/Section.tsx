'use client';
import dynamic from 'next/dynamic';
import {useLab} from '@/lib/store';
import type {AnalysisSnapshot,AnalysisProject} from '@/lib/analysis/models';
import {Title} from './Common';
const Projects=dynamic(()=>import('./Projects').then(m=>m.Projects));
const Library=dynamic(()=>import('./Learning').then(m=>m.Library));
const Study=dynamic(()=>import('./Learning').then(m=>m.Study));
const Strategies=dynamic(()=>import('./Learning').then(m=>m.Strategies));
const Calculators=dynamic(()=>import('./Calculators').then(m=>m.Calculators));
const BuildingAnalysisLab=dynamic(()=>import('./analysis').then(m=>m.BuildingAnalysisLab));
const ClimateSiteAnalysis=dynamic(()=>import('./analysis').then(m=>m.ClimateSiteAnalysis));
const Materials=dynamic(()=>import('./Resources').then(m=>m.Materials));
const Standards=dynamic(()=>import('./Resources').then(m=>m.Standards));
const Settings=dynamic(()=>import('./Resources').then(m=>m.Settings));
const Scenarios=dynamic(()=>import('./Scenarios').then(m=>m.Scenarios));
const DesignStudies=dynamic(()=>import('./DesignStudies').then(m=>m.DesignStudies));
const Reports=dynamic(()=>import('./Reports').then(m=>m.Reports));
export function Section({id}:{id:string}){
 const {state,change,notice,ready}=useLab(),p=state.projects.find(p=>p.id===state.active);
 const project:AnalysisProject|undefined=p?{name:p.name,area:p.area,occupants:p.occupants,latitude:p.latitude??undefined,longitude:p.longitude??undefined,tariff:p.tariff??undefined,gridFactor:p.gridFactor??undefined,wallArea:p.wallArea??undefined,orientation:p.orientation}:undefined;
 function save(s:AnalysisSnapshot){const record={...s,id:crypto.randomUUID(),kind:'Analysis' as const,projectId:p?.id||'',revision:p?.revision||0,unit:'',value:null,steps:[],formula:'See model inputs and documented assumptions.',source:'Building Analysis Lab · '+s.title};change(v=>({...v,saved:[record,...v.saved]}));notice('Analysis saved to reports.')}
 switch(id){case 'projects':return <Projects/>;case 'library':return <Library/>;case 'study':return <Study/>;case 'strategies':return <Strategies/>;case 'calculators':case 'formulas':return <Calculators key={id} formulas={id==='formulas'}/>;case 'scenarios':return <Scenarios/>;case 'materials':return <Materials/>;case 'standards':return <Standards/>;case 'reports':return <Reports/>;case 'settings':return <Settings/>;case 'analysis':case 'climate':return <div className="page"><Title title={id==='analysis'?'Building analysis lab':'Climate & site analysis'} text={id==='analysis'?'Test design choices with linked preliminary engineering calculations.':'Study local climate, solar exposure and imported simulation results.'}/>{ready&&(id==='analysis'?<BuildingAnalysisLab key={p?.id+'-'+p?.revision} project={project} onSave={save}/>:<ClimateSiteAnalysis key={p?.id+'-'+p?.revision} project={project} onSave={save}/>)}{ready&&id==='analysis'&&<DesignStudies save={save}/>}</div>;default:return null}
}
