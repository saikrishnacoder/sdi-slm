const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {calculators,calculate,defaultsFor}=require('../lib/calculations/index.ts');
const {modules,sources}=require('../data/curriculum.json');
const root=path.join(__dirname,'../docs');
const escape=s=>String(s).replaceAll('|','\\|').replaceAll('\n',' ');
const tools=calculators.map(c=>[c.moduleId,c.name,c.formula,c.source,calculate(c.id,defaultsFor(c)).value+' '+c.unit,c.id]);
fs.writeFileSync(path.join(root,'calculator-coverage.md'),'# Calculator and formula coverage\n\n'+tools.length+' working calculator definitions. Each reference calculation uses the default example inputs. Calculator IDs are stable links from the formula library, revision tools and saved runs.\n\n| Module | Calculator | Equation | Source | Worked output | ID |\n|---|---|---|---|---|---|\n'+tools.map(row=>'| '+row.map(escape).join(' | ')+' |').join('\n')+'\n');
const lines=['# Source formula crosswalk','','Each equation-bearing passage is listed in its module and section. The linked reader preserves the full worked context. The companion registry lists executable equations and their accounting boundaries.','','| Module and section | Source passage | Reader |','|---|---|---|'];
for(const m of modules)for(const s of m.sections)for(const b of s.blocks){
 const t=b.type==='table'?(b.rows||[]).map(r=>r.join(' · ')).join(' / '):b.text;
 if(t&&/[=≈÷×]/.test(t))lines.push('| '+escape(m.title+' / '+s.title)+' | '+escape(t)+' | [Explanation](/library/?item='+m.id+') |');
}
fs.writeFileSync(path.join(root,'source-formulas.md'),lines.join('\n')+'\n');
console.log(sources.length+' source documents, '+modules.length+' learning modules, '+tools.length+' calculators, '+(lines.length-6)+' formula passages');
console.log(calculators.map(c=>c.id).join(' '));
