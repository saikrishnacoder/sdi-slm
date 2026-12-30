import {describe,it,expect} from 'vitest';
import {guidedStudies} from '../data/guided-studies';
import curriculum from '../data/curriculum.json';
import {getCalculator,defaultsFor,calculate} from '../lib/calculations';
describe('guided learning',()=>{
 it('provides a design study for every module and an online reading for every source',()=>{
  expect(Object.keys(guidedStudies).sort()).toEqual(curriculum.modules.map(m=>m.id).sort());
  for(const s of curriculum.sources){expect(s.url).toBe('/library/?item=source-'+s.id);expect(curriculum.modules.some(m=>m.sections.some(section=>section.blocks.some(b=>b.sourceIds.includes(s.id))))).toBe(true)}
 });
 for(const [id,study] of Object.entries(guidedStudies))it('computes valid slider results for '+id,()=>{
  const tool=getCalculator(study.tool)!;expect(tool.inputs.some(i=>i.key===study.variable)).toBe(true);
  for(const x of [study.min,study.start,study.comparison,study.max])expect(Number.isFinite(calculate(tool.id,{...defaultsFor(tool),...study.inputs,[study.variable]:x}).value)).toBe(true);
  expect(study.choices[study.correct]).toBeTruthy();
 });
});
