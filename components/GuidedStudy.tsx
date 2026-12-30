'use client';
import Link from 'next/link';
import {useState} from 'react';
import {BookOpen,Calculator,CheckCircle2,ChevronRight,FlaskConical,RotateCcw} from 'lucide-react';
import {guidedStudies} from '@/data/guided-studies';
import {calculate,defaultsFor,getCalculator} from '@/lib/calculations';
import {numberText} from '@/lib/model';
import {href} from '@/lib/routes';
import './guided-study.css';
export function GuidedStudy({id,onRead}:{id:string;onRead:()=>void}){
 const study=guidedStudies[id],tool=getCalculator(study.tool)!;
 const [input,setInput]=useState(study.comparison),[choice,setChoice]=useState<number|null>(null);
 const base={...defaultsFor(tool),...study.inputs},unit=tool.inputs.find(i=>i.key===study.variable)!.unit;
 const variable=tool.inputs.find(i=>i.key===study.variable)!.label;
 const baseline=calculate(tool.id,{...base,[study.variable]:study.start}),trial=calculate(tool.id,{...base,[study.variable]:input});
 const max=Math.max(Math.abs(baseline.value),Math.abs(trial.value),Number.EPSILON);
 return <article className="guided-study" aria-label="Guided design study"><header className="case-intro"><p><FlaskConical size={16}/> Guided design study</p><h2>{study.title}</h2><div>{study.scene}</div></header>
 <section className="case-experiment"><h3>Try the design change</h3><label htmlFor={'trial-'+id}>{variable} <output>{numberText(input)} {unit}</output></label><input id={'trial-'+id} type="range" min={study.min} max={study.max} step={study.step} value={input} onChange={e=>setInput(Number(e.target.value))}/><div className="case-scale"><span>{numberText(study.min)} {unit}</span><span>{numberText(study.max)} {unit}</span></div>
 <h4>{study.measure}</h4><div className="case-results" aria-live="polite">{[[baseline.value,study.start,'Original case'],[trial.value,input,'Your case']].map(([v,setting,name],i)=><div key={String(name)} className={'case-result r'+i}><div><span>{name} <small>({numberText(Number(setting))} {unit})</small></span><b>{numberText(Number(v))} <small>{trial.unit}</small></b></div><div className="case-track"><i style={{width:Math.abs(Number(v))/max*100+'%'}}/></div></div>)}</div>
 <p className="case-note">{study.boundary}</p><div className="case-actions"><button onClick={()=>setInput(study.start)}><RotateCcw size={14}/>Reset to original case</button><Link href={href('calculators',tool.id)}><Calculator size={15}/>Inspect the calculation</Link></div></section>
 <section className="case-question"><h3>Check your reasoning</h3><p>{study.prompt}</p><div className="case-options">{study.choices.map((c,i)=><button key={c} onClick={()=>setChoice(i)} aria-pressed={choice===i}>{c}{choice===i&&<ChevronRight size={15}/>}</button>)}</div>{choice!==null&&<div className="case-feedback" role="status"><CheckCircle2 size={16}/><span><b>{choice===study.correct?'Correct.':'Revisit the principle.'}</b> {study.explanation}</span></div>}</section>
 <footer><button className="learn-button" onClick={onRead}><BookOpen size={16}/>Read the full lesson</button><span>Illustrative exercise based on the SLM concepts</span></footer></article>
}
