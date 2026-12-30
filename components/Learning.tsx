'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Bookmark, Calculator as CalculatorIcon, Check, ChevronLeft, ChevronRight, Download, FileText, Highlighter, Layers3, Lightbulb, ListChecks, NotebookPen, RotateCcw } from 'lucide-react';
import type { CurriculumModule } from '@/data/curriculum-types';
import { modules, moduleInfo, sources, type Block, type StudyModule } from '@/lib/data';
import { useLab } from '@/lib/store';
import { href } from '@/lib/routes';
import { calculators, calculate, defaultsFor } from '@/lib/calculations';
import { Empty, Filter, Segments, Title, useItem } from './Common';
import './learning.css';
import {GuidedStudy} from './GuidedStudy';
import { ModuleChallenge } from './ModuleChallenge';
import { challenges } from '@/lib/learning/challenges';

type Module = StudyModule & Pick<CurriculumModule, 'commonMistakes' | 'glossary'>;
const lessons = modules as Module[];
const studyModes = ['Module quiz', 'Flashcards', 'Numerical practice', 'Formula revision', 'Review mistakes'] as const;
const readingModes = ['Design game', 'Guided study', 'Complete study', 'Quick revision', 'Office application'] as const;
const toggle = (items: string[], key: string) => items.includes(key) ? items.filter(item => item !== key) : [...items, key];
const cleanTitle = (s: string) => s.replace(/^\d{1,2}(?:\.\s+|\s{2,})/, '');

function ModuleIcon({ id }: { id: string }) {
  const [Icon, color] = moduleInfo[id];
  return <span className={'learn-icon learn-tone-' + color}><Icon size={23} strokeWidth={1.7} /></span>;
}

function SourceLinks({ ids }: { ids: string[] }) {
  return <div className="learn-source-list">{sources.filter(source => ids.includes(source.id)).map(source =>
    <a key={source.id} href={source.url} className="learn-source"><BookOpen size={17}/><span>{source.title}<small>Read the sections online</small></span><ChevronRight size={16}/></a>
  )}</div>;
}

function SourceReading({source}:{source:(typeof sources)[number]}) {
  const studySections=lessons.flatMap(m=>m.sections.map(section=>({m,section,blocks:section.blocks.filter(b=>b.sourceIds.includes(source.id))}))).filter(s=>s.blocks.length);
  const seen=new Set<string>();
  const readings=studySections.map(s=>({...s,blocks:s.blocks.filter(b=>{const key=JSON.stringify([b.type,b.text,b.rows]);if(seen.has(key))return false;seen.add(key);return true})})).filter(s=>s.blocks.length);
  return <div className="learn-area edition-reader"><a className="learn-back" href={href('library')}><ChevronLeft size={15}/>SLM library</a><Title title={source.title} text="Explore this reading by section, including its examples and tables."/><div className="case-actions">{source.moduleIds.map(id=><a key={id} href={href('library',id)}><BookOpen size={15}/>Open module · {lessons.find(m=>m.id===id)?.shortTitle}</a>)}</div><div className="edition-sections">{readings.map((s,i)=><details key={s.m.id+s.section.id} open={i===0}><summary>{cleanTitle(s.section.title)}</summary>{s.blocks.map((b,j)=><div className="learn-block" key={j}><ReadingBlock block={b}/></div>)}</details>)}</div></div>;
}

function Bullets({ items }: { items: string[] }) {
  return <ul className="learn-bullets">{items.map(text => <li key={text}>{text}</li>)}</ul>;
}

export function Library() {
  const item = useItem();
  const { state } = useLab();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'All modules' | 'Bookmarked' | 'Reading collection'>('All modules');
  const [trail,setTrail] = useState('All topics');
  const trails:Record<string,string[]>={'Shape the envelope':['energy','heat-transfer','passive-design'],'Condition the space':['thermal-comfort','operative-temperature','indoor-air-quality','hvac-design','mechanical-hvac'],'Manage resources':['water','resilience'],'Compare impacts':['cost','embodied-carbon']};
  const edition=sources.find(s=>'source-'+s.id===item);
  const selected = lessons.find(module => module.id === item);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every(word => text.toLowerCase().includes(word));
  if(edition)return <SourceReading source={edition}/>;
  if (selected) return <Reader key={selected.id} module={selected} />;
  const filtered = lessons.filter(module => (view==='Bookmarked'||trail==='All topics'||trails[trail]?.includes(module.id)) && (view !== 'Bookmarked' || state.bookmarks.includes(module.id)) &&
    matches([module.title, module.description, ...module.sections.flatMap(section => [section.title, ...section.blocks.map(block => block.text)])].join(' ')));
  const documents = sources.filter(source => matches(source.title + ' ' + source.filename));
  return <div className="learn-area">
    <Title title="SLM library" text="Play three design levels in each module. Test a building decision, compare results and use the course notes to improve your next design." />
    <div className="learn-toolbar"><Segments values={['All modules', 'Bookmarked', 'Reading collection'] as const} value={view} set={setView} />
      <Filter value={query} onChange={setQuery} placeholder={view === 'Reading collection' ? 'Find a reading' : 'Search modules and notes'} /></div>
    {view === 'Reading collection' ? <>
      <div className="learn-list-label"><h2>Course readings</h2><span>{documents.length} readings</span></div>
      {documents.length ? <SourceLinks ids={documents.map(source => source.id)} /> : <Empty title="No matching readings">Try a module name or reading title.</Empty>}
    </> : <>
      {view==='All modules'&&<div className="trail-nav" aria-label="Learning paths">{['All topics',...Object.keys(trails)].map(t=><button key={t} onClick={()=>setTrail(t)} aria-pressed={trail===t}>{t}</button>)}</div>}
      <div className="learn-list-label"><h2>{view === 'Bookmarked' ? 'Bookmarked modules' : 'Learning modules'}</h2><span>{filtered.length} modules</span></div>
      {filtered.length ? <div className="learn-grid">{filtered.map(module =>
        <a key={module.id} className="learn-card" href={href('library', module.id)}>
          <div className="learn-card-top"><ModuleIcon id={module.id} />{state.complete.includes(module.id) ? <span className="learn-completed"><Check size={14} />Completed</span> : state.bookmarks.includes(module.id) && <Bookmark size={16} fill="currentColor" />}</div>
          <h3>{module.title}</h3><p>{challenges[module.id].title}</p>
          <div className="learn-card-bottom"><span><Layers3 size={15}/>{state.designGames[module.id] ? state.designGames[module.id].runs.filter(run => run.bestStars > 0).length + '/3 levels cleared' : '3 levels'}</span><span><BookOpen size={15} />{module.sections.length} sections</span><span><FileText size={15} />{module.sourceIds.length} sources</span></div>
        </a>
      )}</div> : <Empty title={view === 'Bookmarked' && !query ? 'Your bookmarked modules appear here' : 'No matching modules'}>{view === 'Bookmarked' && !query ? 'Open a module and choose Bookmark to keep it here.' : 'Try a different topic or clear the search.'}</Empty>}
    </>}
  </div>;
}

type ConceptPath = [string, string][];
const paths: Record<string, ConceptPath> = {
  energy: [['Site demand', 'Add consumption within a stated energy and floor-area boundary.'], ['Demand reduction', 'Use schedules and passive measures to lower the annual load.'], ['Renewable balance', 'Compare annual demand and renewable generation, then check when each is available.']],
  'heat-transfer': [['Material layer', 'Divide layer thickness by conductivity to find its thermal resistance.'], ['Assembly', 'Add the series resistances and surface films, then take the reciprocal for U-value.'], ['Heat flow', 'Multiply assembly U-value by area and the temperature difference to estimate steady heat flow.']],
  'passive-design': [['Solar path', 'Select a location, season and time and establish the solar angle convention.'], ['Shading mask', 'Plot the overhang or fin geometry against the times when direct sun is unwanted.'], ['Occupied room', 'Check useful daylight, winter sun and unwanted solar gain together.']],
  'thermal-comfort': [['Occupant', 'Clothing and activity determine insulation and metabolic heat production.'], ['Environment', 'Air temperature, radiant temperature, humidity and air speed affect heat exchange.'], ['Comfort model', 'Select a model applicable to the operating mode and record its input assumptions.']],
  'operative-temperature': [['Surfaces', 'Surface temperatures and occupant view factors establish the radiant environment.'], ['Air movement', 'Convective heat exchange depends on air temperature and air speed.'], ['Operative temperature', 'Combine radiant and convective effects using weights that suit the air speed.']],
  'indoor-air-quality': [['Pollutant sources', 'Identify occupancy, materials and activities that contribute indoor contaminants.'], ['Outdoor supply', 'Add people and area ventilation components for the selected room type.'], ['Room response', 'Dilution depends on airflow, room volume, mixing and whether the source continues.']],
  'hvac-design': [['Heat gains', 'Estimate envelope, outdoor air and internal sensible and latent gains.'], ['Coincident peak', 'Evaluate the largest combined load at a common time.'], ['Equipment selection', 'Check manufacturer capacity at site design conditions and verify ventilation and humidity control.']],
  'mechanical-hvac': [['Evaporator', 'At low pressure the refrigerant absorbs heat from the building and evaporates.'], ['Compressor', 'Electrical work raises refrigerant vapour pressure and temperature.'], ['Condenser', 'The refrigerant rejects heat outdoors and condenses.'], ['Expansion valve', 'Pressure drops across the valve and the cold mixture returns to the evaporator.']],
  water: [['Catchment', 'Multiply each connected surface area by its runoff coefficient.'], ['Storage', 'Add harvested inflow, respect tank capacity and record overflow.'], ['End uses', 'Meet suitable demand from stored water and reuse. Record any shortfall.']],
  resilience: [['Site exposure', 'Identify local hazards, exposed occupants and vulnerable equipment.'], ['Critical functions', 'Define the power and water demands that must continue during disruption.'], ['Autonomy', 'Divide available usable resources by daily critical need and check the duration of service.']],
  cost: [['Quantity takeoff', 'Measure the items in each design and apply rates with consistent scope and dates.'], ['Cash flows', 'Record investment, operating savings, replacements and residual value by period.'], ['Present value', 'Discount cash flows to a common date and compare alternatives at the same service level.']],
  'embodied-carbon': [['Quantity', 'Choose comparable assemblies and take off each material in a declared unit.'], ['Emission factor', 'Use a factor with matching units, geography, date and life-cycle boundary.'], ['Carbon total', 'Sum material contributions and add the applicable delivery and construction stages.']],
};

function ConceptDiagram({ module }: { module: Module }) {
  const [stage, setStage] = useState(0);
  const path = paths[module.id];
  return <section className="learn-diagram" aria-label={module.title + ' concept diagram'}>
    <div className="learn-minihead"><Layers3 size={16} /><h3>Concept diagram</h3></div>
    <ol>{path.map(([label], index) => <li key={label}>
      <button aria-pressed={index === stage} onClick={() => setStage(index)}>{label}</button>{index < path.length - 1 && <ChevronRight size={15} aria-hidden="true" />}
    </li>)}</ol>
    <p aria-live="polite"><strong>{path[stage][0]}.</strong> {path[stage][1]}</p>
  </section>;
}

function ReadingBlock({ block }: { block: Block }) {
  if (block.type === 'heading') return <h3>{block.text}</h3>;
  if (block.type === 'table' && block.rows?.length) return <div className="learn-table-wrap"><table>
    <thead><tr>{block.rows[0].map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead>
    <tbody>{block.rows.slice(1).map((row, index) => <tr key={index}>{row.map((cell, col) => <td key={col}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
  return <p>{block.text}</p>;
}

function Annotation({ sectionId }: { sectionId: string }) {
  const { state, change, notice } = useLab();
  const saved = state.notes[sectionId] ?? '';
  const [draft, setDraft] = useState<string | null>(null);
  return <details className="learn-detail"><summary><NotebookPen size={17} />My section note{saved ? ' · saved' : ''}</summary>
    <textarea aria-label="My section note" rows={4} value={draft ?? saved} placeholder="Record a question, assumption or project application…" onChange={event => setDraft(event.target.value)} />
    <button className="learn-button" disabled={draft === null || draft === saved} onClick={() => {
      const value = (draft ?? '').trim();
      change(s => { const notes = { ...s.notes }; if (value) notes[sectionId] = value; else delete notes[sectionId]; return { ...s, notes }; });
      setDraft(null); notice(value ? 'Section note saved.' : 'Section note removed.');
    }}>Save note</button>
  </details>;
}

function RelatedTools({ module }: { module: Module }) {
  const tools = calculators.filter(tool => tool.moduleId === module.id);
  if (!tools.length) return null;
  return <details className="learn-detail"><summary><CalculatorIcon size={17} />Related calculators and formulas <small>{tools.length}</small></summary>
    <div className="learn-tool-list">{tools.map(tool => <div key={tool.id}><Link href={href('calculators', tool.id)}>{tool.name}</Link><Link aria-label={tool.name + ' formula'} href={href('formulas', tool.id)}>Formula</Link></div>)}</div>
  </details>;
}

function Reader({ module }: { module: Module }) {
  const { state, change, notice } = useLab();
  const [mode, setMode] = useState<typeof readingModes[number]>('Design game');
  const [index, setIndex] = useState(0);
  const [marking, setMarking] = useState(false);
  const section = module.sections[index];
  const bookmark = state.bookmarks.includes(module.id);
  const complete = state.complete.includes(module.id);
  function readSection(next: number) {
    setIndex(next); setMode('Complete study'); setMarking(false);
    document.getElementById('learning-reader')?.scrollIntoView({ block: 'start' });
  }
  return <div className="learn-area">
    <a className="learn-back" href={href('library')}><ChevronLeft size={16} />SLM library</a>
    <Title title={module.title} text={module.description} action={<button aria-pressed={bookmark} className="learn-button" onClick={() => change(s => ({ ...s, bookmarks: toggle(s.bookmarks, module.id) }))}>
      <Bookmark size={16} fill={bookmark ? 'currentColor' : 'none'} />{bookmark ? 'Bookmarked' : 'Bookmark'}
    </button>} />
    <div className="learn-reader-layout">
      <div className="learn-reader-main" id="learning-reader">
        <Segments values={readingModes} value={mode} set={setMode} />
        {mode === 'Design game' && <ModuleChallenge moduleId={module.id} onRead={() => readSection(0)} />}
        {mode === 'Guided study' && <GuidedStudy key={module.id} id={module.id} onRead={()=>readSection(0)}/>}
        {mode === 'Complete study' && <article className="learn-pane">
          <div className="learn-reading-head"><span>Section {index + 1} of {module.sections.length}</span><button className="learn-button compact" aria-pressed={marking} onClick={() => setMarking(!marking)}><Highlighter size={15} />{marking ? 'Finish highlighting' : 'Highlight'}</button></div>
          <h2>{cleanTitle(section.title)}</h2>
          {section.blocks.map((block, blockIndex) => {
            const key = section.id + ':' + blockIndex;
            const highlighted = state.highlights.includes(key);
            return <div key={key} className={'learn-block' + (highlighted ? ' is-highlighted' : '')}>
              {marking && <button className="learn-mark" aria-pressed={highlighted} onClick={() => change(s => ({ ...s, highlights: toggle(s.highlights, key) }))}><Highlighter size={13} />{highlighted ? 'Remove highlight' : 'Highlight passage'}</button>}
              <ReadingBlock block={block} />
            </div>;
          })}
          <div className="learn-page-paging"><button disabled={index === 0} className="learn-button compact" onClick={() => readSection(index - 1)}><ChevronLeft size={15} />Previous</button>
            {index + 1 < module.sections.length ? <button className="learn-button compact" onClick={() => readSection(index + 1)}>Next section<ChevronRight size={15} /></button> : <Link className="learn-button compact" href={href('study', module.id)}>Practice questions</Link>}
          </div>
          <Annotation key={section.id} sectionId={section.id} />
          <details className="learn-detail"><summary><FileText size={17} />Sources for this section</summary><SourceLinks ids={section.sourceIds} /></details>
        </article>}
        {mode === 'Quick revision' && <div className="learn-pane"><h2>Revision summary</h2><Bullets items={module.revision} />
          <h3>Key terms</h3><dl className="learn-terms">{module.glossary.map(item => <div key={item.term}><dt>{item.term}</dt><dd>{item.definition}</dd></div>)}</dl>
          <h3>Common mistakes</h3><Bullets items={module.commonMistakes} />
          <Link className="learn-button" href={href('study', module.id)}><ListChecks size={16} />Practice this module</Link>
        </div>}
        {mode === 'Office application' && <div className="learn-pane"><h2>Apply this module to an office</h2><Bullets items={module.applications} />
          <ConceptDiagram module={module} /><RelatedTools module={module} />
          <Link className="learn-button" href={href('analysis')}>Explore the analysis lab</Link>
        </div>}
        {mode !== 'Office application' && <div className="learn-pane learn-supplement"><ConceptDiagram module={module} /><RelatedTools module={module} /></div>}
      </div>
      <aside className="learn-aside"><div className="learn-pane">
        <h2>In this module</h2><details className="learn-detail"><summary>Learning objectives</summary><Bullets items={module.objectives} /></details>
        <label className="learn-select-label" htmlFor="learn-section-select">Go to section</label><select id="learn-section-select" value={index} onChange={e => readSection(Number(e.target.value))}>{module.sections.map((s, i) => <option key={s.id} value={i}>{i + 1}. {cleanTitle(s.title)}</option>)}</select>
        <ol className="learn-contents">{module.sections.map((s, i) => <li key={s.id}><button aria-current={i === index && mode === 'Complete study' ? 'step' : undefined} onClick={() => readSection(i)}>{cleanTitle(s.title)}</button></li>)}</ol>
        <button className="learn-button wide" aria-pressed={complete} onClick={() => {
          change(s => ({ ...s, complete: toggle(s.complete, module.id) })); notice(complete ? 'Module marked as in progress.' : 'Module completed.');
        }}><Check size={16} />{complete ? 'Completed' : 'Mark module complete'}</button>
      </div><div className="learn-pane"><h2>Source readings</h2><SourceLinks ids={module.sourceIds} /></div></aside>
    </div>
  </div>;
}

type StudyTool = typeof calculators[number];
type Question = Module['questions'][number];
const quizKey = (id: string, i: number) => id + ':quiz:' + i;
const numericKey = (id: string, toolId: string) => id + ':numeric:' + toolId;
const plainNumber = (n: number) => new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 7 }).format(n);

function QuizAttempt({ question, id }: { question: Question; id: string }) {
  const { change } = useLab();
  const [choice, setChoice] = useState('');
  const [submitted, setSubmitted] = useState(false);
  return <div className="learn-attempt">
    <span className="learn-meta">{question.difficulty}</span>
    <h3>{question.prompt}</h3>
    <fieldset disabled={submitted} className="learn-choices"><legend className="learn-sr">Choose one answer</legend>
      {question.choices.map(answer => <label key={answer} className={
        submitted && answer === question.answer ? 'learn-correct' : submitted && answer === choice ? 'learn-incorrect' : ''
      }><input type="radio" name={id} value={answer} checked={choice === answer} onChange={() => setChoice(answer)} /><span>{answer}</span></label>)}
    </fieldset>
    {submitted ? <div role="status" className="learn-feedback"><strong>{choice === question.answer ? 'Correct.' : 'Correct answer: ' + question.answer}</strong><p>{question.explanation}</p></div>
      : <button className="learn-button primary" disabled={!choice} onClick={() => { setSubmitted(true); change(s => ({ ...s, answers: { ...s.answers, [id]: choice === question.answer } })); }}>Check answer</button>}
  </div>;
}

function NumericAttempt({ tool }: { tool: StudyTool }) {
  const { change } = useLab();
  const [entry, setEntry] = useState('');
  const [checked, setChecked] = useState(false);
  const values = defaultsFor(tool);
  const answer = calculate(tool.id, values);
  const tolerance = Math.max(Math.abs(answer.value) * .005, .000001);
  const number = entry.trim() ? Number(entry) : NaN;
  const correct = Number.isFinite(number) && Math.abs(number - answer.value) <= tolerance;
  return <div className="learn-attempt"><span className="learn-meta">Illustrative inputs</span><h3>Calculate {tool.name.toLowerCase()}</h3>
    <p>{tool.description}</p><dl className="learn-givens">{tool.inputs.map(field => <div key={field.key}><dt>{field.label}</dt><dd>{plainNumber(values[field.key])} {field.unit}</dd></div>)}</dl>
    <form onSubmit={e => { e.preventDefault(); if (!Number.isFinite(number)) return; setChecked(true); change(s => ({ ...s, answers: { ...s.answers, [numericKey(tool.moduleId, tool.id)]: correct } })); }}>
      <label className="learn-select-label" htmlFor={'numeric-' + tool.id}>Your answer ({tool.unit})</label><div className="learn-answer-entry">
        <input id={'numeric-' + tool.id} required type="number" step="any" value={entry} disabled={checked} onChange={e => setEntry(e.target.value)} placeholder="Enter a value" />
        <button disabled={checked || !Number.isFinite(number)} className="learn-button primary">Check answer</button>
      </div><small>Answers within 0.5% of the calculated value are accepted.</small>
    </form>
    {checked && <div className="learn-feedback" role="status"><strong>{correct ? 'Correct.' : 'Calculated answer'} {plainNumber(answer.value)} {tool.unit}</strong>
      <ol>{answer.steps.map((step, i) => <li key={i}>{step}</li>)}</ol><p>{tool.assumptions.join(' ')}</p>
      <Link className="learn-inline-link" href={href('calculators', tool.id)}>Open this calculator</Link>
    </div>}
  </div>;
}

function FlipCard({ front, back, detail }: { front: string; back: string; detail?: string }) {
  const [flipped, setFlipped] = useState(false);
  return <button type="button" aria-pressed={flipped} className={'learn-flip' + (flipped ? ' is-flipped' : '')} onClick={() => setFlipped(!flipped)}>
    <span className="learn-meta">{flipped ? 'Answer' : 'Recall'}</span>
    {flipped ? <><strong>{back}</strong>{detail && <span>{detail}</span>}</> : <strong>{front}</strong>}
    <small><RotateCcw size={14} />{flipped ? 'Show prompt' : 'Reveal answer'}</small>
  </button>;
}

function PageThrough({ start, length, label, set }: { start: number; length: number; label: string; set: (n: number) => void }) {
  return <div className="learn-pagination"><button aria-label={'Previous ' + label} disabled={start === 0} className="learn-button compact" onClick={() => set(start - 1)}><ChevronLeft size={16} />Previous</button>
    <span>{start + 1} / {length}</span><button aria-label={'Next ' + label} disabled={start + 1 === length} className="learn-button compact" onClick={() => set(start + 1)}>Next<ChevronRight size={16} /></button></div>;
}

function ReviewMistakes({ module, tools }: { module: Module; tools: StudyTool[] }) {
  const { state } = useLab();
  const missedQuestions = module.questions.flatMap((q, i) => state.answers[quizKey(module.id, i)] === false ? [{ q, i }] : []);
  const missedTools = tools.filter(tool => state.answers[numericKey(module.id, tool.id)] === false);
  if (missedQuestions.length + missedTools.length === 0) return <Empty title="No questions to review">Incorrect answers from this module’s quiz and numerical practice appear here. A correct retry clears the question.</Empty>;
  return <div>{missedQuestions.map(({ q, i }) => <details className="learn-detail" key={i}><summary>{q.prompt}</summary><QuizAttempt question={q} id={quizKey(module.id, i)} /></details>)}
    {missedTools.map(tool => <details className="learn-detail" key={tool.id}><summary>{tool.name}</summary><NumericAttempt tool={tool} /></details>)}</div>;
}

function StudyDeck({ module, mode }: { module: Module; mode: typeof studyModes[number] }) {
  const [index, setIndex] = useState(0);
  const [level, setLevel] = useState('All difficulty levels');
  const tools = useMemo(() => calculators.filter(tool => tool.moduleId === module.id), [module.id]);
  const questions = module.questions.map((q, i) => ({ q, i })).filter(({ q }) => level === 'All difficulty levels' || q.difficulty === level);
  const cards = [...module.glossary.map(term => ({ front: term.term, back: term.definition, detail: '' })), ...module.questions.map(question => ({ front: question.prompt, back: question.answer, detail: question.explanation }))];
  if (mode === 'Review mistakes') return <ReviewMistakes module={module} tools={tools} />;
  if (mode === 'Module quiz') {
    if (!questions.length) return <Empty title="No questions at this level">Choose another difficulty level.</Empty>;
    const { q, i } = questions[index];
    return <><div className="learn-reading-head"><span>Question {index + 1} of {questions.length}</span><select aria-label="Difficulty level" value={level} onChange={e => { setLevel(e.target.value); setIndex(0); }}>
      {['All difficulty levels', 'Foundation', 'Applied', 'Advanced'].map(l => <option key={l}>{l}</option>)}</select></div>
      <QuizAttempt key={i} question={q} id={quizKey(module.id, i)} /><PageThrough start={index} length={questions.length} label="question" set={setIndex} /></>;
  }
  if (mode === 'Flashcards') {
    const card = cards[index];
    return <><FlipCard key={index} {...card} /><PageThrough start={index} length={cards.length} label="flashcard" set={setIndex} /></>;
  }
  if (!tools.length) return <Empty title="No registered formulas">Open the module to review its worked examples.</Empty>;
  const current = tools[index];
  return <>
    <label className="learn-select-label" htmlFor="study-tool">Choose a {mode === 'Formula revision' ? 'formula' : 'problem'}</label>
    <select id="study-tool" value={current.id} onChange={e => setIndex(tools.findIndex(tool => tool.id === e.target.value))}>{tools.map(tool => <option value={tool.id} key={tool.id}>{tool.name}</option>)}</select>
    {mode === 'Numerical practice' ? <NumericAttempt key={current.id} tool={current} /> : <>
      <FlipCard key={current.id} front={'Recall the relationship for ' + current.name.toLowerCase() + '.'} back={current.formula} detail={current.description + ' Output: ' + current.unit + '.'} />
      <Link className="learn-inline-link" href={href('formulas', current.id)}>View variables, assumptions and source</Link>
    </>}
    <PageThrough start={index} length={tools.length} label="formula" set={setIndex} />
  </>;
}

export function Study() {
  const item = useItem();
  const selected = lessons.find(module => module.id === item) ?? lessons[0];
  const { state } = useLab();
  const router = useRouter();
  const [mode, setMode] = useState<typeof studyModes[number]>('Module quiz');
  const answers = Object.entries(state.answers).filter(([k]) => k.startsWith(selected.id + ':'));
  return <div className="learn-area">
    <Title title="Study & revision" text="Recall concepts, practise engineering calculations and revisit the questions you missed." />
    <div className="learn-study-layout"><div>
      <div className="learn-study-controls"><label className="learn-select-label" htmlFor="practice-module">Study module</label>
        <select id="practice-module" value={selected.id} onChange={e => router.push(href('study', e.target.value), { scroll: false })}>{lessons.map(module => <option key={module.id} value={module.id}>{module.title}</option>)}</select>
      </div>
      <Segments values={studyModes} value={mode} set={setMode} />
      <section className="learn-pane"><div className="learn-list-label"><h2>{mode}</h2></div><StudyDeck key={selected.id + mode} module={selected} mode={mode} /></section>
    </div><aside className="learn-aside"><div className="learn-pane"><ModuleIcon id={selected.id} /><h2>{selected.title}</h2><p>{selected.description}</p>
      <dl className="learn-givens"><div><dt>Questions attempted</dt><dd>{answers.length}</dd></div><div><dt>Correct on latest attempt</dt><dd>{answers.filter(([, correct]) => correct).length}</dd></div><div><dt>To review</dt><dd>{answers.filter(([, correct]) => !correct).length}</dd></div></dl>
      <Link className="learn-button" href={href('library', selected.id)}><BookOpen size={15} />Read module</Link>
    </div></aside></div>
  </div>;
}

const strategies = [
  ['passive-design', 'Envelope', 'Shade windows during occupied hours', 'Use a latitude-specific sun path and climate data to identify unwanted sun.', 'Test overhangs in section and fins in plan. Retain useful winter sun and check daylight at workstations.', 'Shaded hours and glazing solar gain'],
  ['heat-transfer', 'Envelope', 'Compare wall and roof assemblies', 'Select a baseline with the same area, indoor setpoint and outdoor conditions.', 'Compare assembly U-values with surface films and document infiltration separately.', 'U-value and conductive heat flow'],
  ['energy', 'Energy', 'Set an EPI target from the available roof', 'Estimate annual PV generation from usable roof area and a documented site yield.', 'Compare annual generation with office demand and test load-reduction measures.', 'Annual EPI and renewable energy balance'],
  ['hvac-design', 'Systems', 'Size cooling for a coincident peak', 'Develop office occupancy, lighting and equipment schedules by zone.', 'Compare a conventional and an efficient envelope using identical weather and occupancy.', 'Coincident sensible and latent peak loads'],
  ['mechanical-hvac', 'Systems', 'Reduce cooling distribution energy', 'Trace the pressure losses in the supply and return network.', 'Compare fan or pump operation at part load, allowing for available space and minimum ventilation.', 'Plant, distribution and auxiliary electricity'],
  ['mechanical-hvac', 'Systems', 'Pair radiant cooling with humidity control', 'Identify which loads the radiant surface and outdoor-air system will meet.', 'Use the occupied-space dew point to check the cooled surface temperature.', 'Surface-to-dew-point margin and system energy'],
  ['thermal-comfort', 'Comfort', 'Evaluate comfort by operating mode', 'Identify naturally ventilated, mixed-mode and conditioned spaces.', 'Compare shade, air movement and occupant controls using a comfort model appropriate to each zone.', 'Occupied comfort hours'],
  ['operative-temperature', 'Comfort', 'Reduce perimeter radiant exposure', 'Compare workstations near glazing with desks in the core.', 'Reduce exposure to hot or sunlit surfaces and evaluate comfort at the same air temperature.', 'Mean radiant and operative temperature'],
  ['indoor-air-quality', 'Comfort', 'Set outdoor airflow by room use', 'Review the population and area of each room against the applicable standard edition.', 'Keep outdoor supply separate from recirculated air and assess the resulting conditioning load.', 'Outdoor airflow and outdoor-air ACH'],
  ['water', 'Water', 'Match stored rainwater to seasonal demand', 'Map connected catchments and document a runoff coefficient for each surface.', 'Test storage through the wet and dry seasons, including backup supply, overflow and treatment losses.', 'Freshwater purchases, tank overflow and deficits'],
  ['resilience', 'Resilience', 'Protect critical functions during outages', 'Map the exposed services and agree on critical daily demands.', 'Compare usable stored energy and water with actual service needs during the design event.', 'Critical-function autonomy in days'],
  ['embodied-carbon', 'Carbon & cost', 'Compare functionally equivalent wall assemblies', 'Select wall alternatives with comparable thermal and structural performance over a common life.', 'Combine the quantity takeoff and compatible factors and record transport separately where relevant.', 'Embodied emissions per m² of assembly'],
  ['cost', 'Carbon & cost', 'Test life-cycle affordability', 'Price comparable baselines using local rates, dated quotations and matched service levels.', 'Compare additional upfront investment with future savings and replacements over the same period.', 'Incremental NPV and life-cycle cost'],
] as const;

export function Strategies() {
  const [discipline, setDiscipline] = useState('All topics');
  const [query, setQuery] = useState('');
  const filtered = strategies.filter(item => (discipline === 'All topics' || item[1] === discipline) && item.join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="learn-area">
    <Title title="Design strategies" text="Explore design decisions from the SLMs and the performance measures that can test them." />
    <div className="learn-toolbar"><Filter value={query} onChange={setQuery} placeholder="Search design strategies" />
      <select aria-label="Strategy topic" value={discipline} onChange={event => setDiscipline(event.target.value)}>{['All topics', ...new Set(strategies.map(item => item[1]))].map(topic => <option key={topic}>{topic}</option>)}</select>
    </div>
    <div className="learn-list-label"><h2>Strategy library</h2><span>{filtered.length} strategies</span></div>
    <div className="learn-strategy-grid">{filtered.map(([mid, topic, title, when, method, metric]) => <article key={title} className="learn-pane learn-strategy">
      <div className="learn-card-top"><ModuleIcon id={mid} /><span className="learn-meta">{topic}</span></div><h3>{title}</h3><p>{when}</p><p>{method}</p>
      <div className="learn-metric"><Lightbulb size={16} /><span><small>Evaluate using</small>{metric}</span></div>
      <Link className="learn-inline-link" href={href('library', mid)}>Study the module</Link>
    </article>)}</div>
    {!filtered.length && <Empty title="No matching strategies">Choose another topic or search term.</Empty>}
  </div>;
}
