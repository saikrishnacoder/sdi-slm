'use client';

import { useEffect, useId, useMemo, useRef } from 'react';
import { href } from '@/lib/routes';
import { ArrowRight, Check, CheckCircle2, Flag, FlaskConical, Lightbulb, LockKeyhole, Play, RotateCcw, Star, Target } from 'lucide-react';
import { numberText } from '@/lib/model';
import { useLab } from '@/lib/store';
import { challenges, type Challenge } from '@/lib/learning/challenges';
import { available, levels, type Axis, type Choice, type Level, type Pair } from '@/lib/learning/levels';
import { choices, earnedStars, isUnlocked, newCampaign, play, sameDesign, statusOf, testDesign, testLimit, type GameAction } from '@/lib/learning/game';
import { ChallengeDiagram } from './ChallengeDiagram';
import './module-challenge.css';

function boundText({ min, max }: Level['bound'], unit: string) {
  if (min !== undefined && max !== undefined) return numberText(min) + ' to ' + numberText(max) + ' ' + unit;
  return min !== undefined ? '≥ ' + numberText(min) + ' ' + unit : '≤ ' + numberText(max!) + ' ' + unit;
}

function Choices({ decision, level, axis, value, finished, choose }: {
  decision: Challenge['decisions'][number]; level: Level; axis: Axis; value: Choice; finished: boolean; choose: (option: Choice) => void;
}) {
  const name = useId();
  return <fieldset className="game-choices" disabled={finished}>
    <legend>{decision.label}</legend>
    <div>{choices.map(i => <label key={i} className={!available(level, axis, i) ? 'unavailable' : undefined}>
      <input type="radio" name={name} checked={value === i} disabled={!available(level, axis, i)} onChange={() => choose(i)} />
      <span>{decision.options[i][0]}{!available(level, axis, i) && <LockKeyhole size={12} aria-label="Unavailable this level" />}</span>
    </label>)}</div>
  </fieldset>;
}

function ResultTrack({ moduleId, index, value }: { moduleId: string; index: Choice; value: number }) {
  const challenge = challenges[moduleId], level = levels[moduleId][index];
  const scale = useMemo(() => {
    const results = choices.flatMap(a => choices.map(b => testDesign(moduleId, index, [a, b]).result));
    const extent = [...results, ...Object.values(level.bound)];
    return { low: Math.min(...extent), high: Math.max(...extent) };
  }, [moduleId, index, level]);
  const position = (x: number) => 2 + 96 * (x - scale.low) / (scale.high - scale.low || 1);
  const start = level.bound.min === undefined ? 0 : position(level.bound.min);
  const end = level.bound.max === undefined ? 100 : position(level.bound.max);
  return <figure className="game-track" aria-label={'Measured result ' + numberText(value) + ' ' + challenge.unit + '. Target ' + boundText(level.bound, challenge.unit)}>
    <div className="game-track-rail"><span style={{ left: start + '%', width: (end - start) + '%' }} /><i style={{ left: position(value) + '%' }} /></div>
    <figcaption><span>{numberText(scale.low)}</span><span>Target zone</span><span>{numberText(scale.high)}</span></figcaption>
  </figure>;
}

function Stars({ count }: { count: number }) {
  return <span className="game-stars" aria-label={count + ' of 3 stars'}>{choices.map(i => <Star key={i} size={18} aria-hidden="true" fill={i < count ? 'currentColor' : 'none'} />)}</span>;
}

export function ModuleChallenge({ moduleId, onRead }: { moduleId: string; onRead: () => void }) {
  const { state, change, ready } = useLab();
  const initial = useMemo(() => newCampaign(moduleId), [moduleId]);
  const campaign = state.designGames[moduleId] ?? initial;
  const index = campaign.active, run = campaign.runs[index];
  const challenge = challenges[moduleId], level = levels[moduleId][index];
  const status = statusOf(moduleId, index, run);
  const last = run.tests.at(-1);
  const result = last && testDesign(moduleId, index, last);
  const alreadyTested = run.tests.some(pair => sameDesign(pair, run.draft));
  const totalStars = campaign.runs.reduce((sum, item) => sum + item.bestStars, 0);
  const heading = useRef<HTMLHeadingElement>(null);
  const view = index + '/' + run.round;
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (previous.current !== null && previous.current !== view) heading.current?.focus();
    previous.current = view;
  }, [ready, view]);
  function dispatch(action: GameAction) {
    change(s => {
      const current = s.designGames[moduleId] ?? initial;
      const next = play(moduleId, current, index, run.round, action);
      return next === current ? s : { ...s, designGames: { ...s.designGames, [moduleId]: next } };
    });
  }
  const labels = (pair: Pair) => challenge.decisions.map((decision, axis) => decision.options[pair[axis]][0]).join(' · ');
  if (!ready) return <div role="status" className="learn-pane">Opening design game…</div>;
  return <article className="design-game" aria-label="Design game">
    <header className="game-header">
      <div><p className="game-eyebrow"><FlaskConical size={16} />Design challenge</p><h2>{challenge.title}</h2><p className="game-context">{challenge.context}</p></div>
      <ChallengeDiagram moduleId={moduleId} challenge={challenge} first={run.draft[0]} second={run.draft[1]} />
    </header>
    <nav className="game-levels" aria-label="Challenge levels">
      {choices.map(i => {
        const unlocked = isUnlocked(campaign, i), best = campaign.runs[i].bestStars;
        return <button key={i} type="button" disabled={!unlocked} aria-current={i === index ? 'step' : undefined}
          aria-label={'Level ' + (i + 1) + ', ' + levels[moduleId][i].title + (best ? ', ' + best + ' stars' : unlocked ? '' : ', locked')}
          onClick={() => dispatch({ type: 'open', destination: i })}>
          <span className="game-stage-mark">{best ? <Check size={15} /> : unlocked ? i + 1 : <LockKeyhole size={13} />}</span>
          <span><small>Level {i + 1}</small><b>{levels[moduleId][i].title}</b></span>
        </button>;
      })}
    </nav>
    <div className="game-body">
      <div className="game-level-heading"><h3 ref={heading} tabIndex={-1}>{level.title}</h3><span><Star size={15} />{totalStars}/9 stars</span></div>
      <p className="game-brief">{level.brief}</p>
      <div className="game-target"><Target size={19} /><span>{challenge.measure}</span><strong>{boundText(level.bound, challenge.unit)}</strong></div>
      <div className="game-controls">
        {([0, 1] as const).map(axis => <Choices key={axis} decision={challenge.decisions[axis]} level={level} axis={axis}
          value={run.draft[axis]} finished={status !== 'playing'} choose={choice => dispatch({ type: 'choose', axis, choice })} />)}
      </div>
      {status === 'playing' && <div className="game-actions">
        <button type="button" className="btn primary" disabled={alreadyTested} onClick={() => dispatch({ type: 'test', design: run.draft })}><Play size={15} />Test design</button>
        <span className="game-turns">{testLimit - run.tests.length} {run.tests.length === testLimit - 1 ? 'test' : 'tests'} left</span>
        {!run.hinted && <button type="button" className="game-hint" onClick={() => dispatch({ type: 'hint' })}><Lightbulb size={15} />Use hint (1 star)</button>}
      </div>}
      {run.hinted && <p className="game-hint-copy"><Lightbulb size={16} />{challenge.hint}</p>}
      <div aria-live="polite" aria-atomic="true">
        {result && <section className={'game-result ' + (result.met ? 'won' : '')} aria-label="Design result">
          <div className="game-result-head"><strong>{result.met ? <CheckCircle2 size={18} /> : <Target size={18} />}
            {result.met ? 'Level cleared' : status === 'exhausted' ? 'Out of tests' : 'Target missed'}</strong>
            {result.met ? <Stars count={earnedStars(run)} /> : <small>Test {run.tests.length} of {testLimit}</small>}</div>
          <div className="game-value">{numberText(result.result)} <span>{challenge.unit}</span></div>
          <p>{challenge.measure} · {result.met ? 'Within target' : missDistance(level, result.result, challenge.unit)}</p>
          <ResultTrack moduleId={moduleId} index={index} value={result.result} />
          <dl className="game-readings">{result.readings.map(r => <div key={r.label}><dt>{r.label}</dt><dd>{numberText(r.value)} {r.unit}</dd></div>)}</dl>
          <p>{result.met ? challenge.lesson : status === 'exhausted' ? 'Start a new run to try another combination.' : 'Change a design choice and test again.'}</p>
        </section>}
      </div>
      {status !== 'playing' && <div className="game-actions">
        {status === 'won' && (index < 2
          ? <button className="btn primary" onClick={() => dispatch({ type: 'open', destination: choices[index + 1] })}>Play level {index + 2}<ArrowRight size={16} /></button>
          : <a href={href('library')} className="btn primary"><Flag size={16} />Choose another module</a>)}
        <button className="learn-button" onClick={() => dispatch({ type: 'replay' })}><RotateCcw size={15} />{status === 'won' ? 'Replay level' : 'Retry level'}</button>
      </div>}
      {run.tests.length > 0 && <details className="game-details"><summary>Compare this run’s designs ({run.tests.length})</summary>
        <ol className="game-history">{run.tests.map((pair, i) => <li key={i}><span>{labels(pair)}</span><b>{numberText(testDesign(moduleId, index, pair).result)} {challenge.unit}</b></li>)}</ol>
      </details>}
      <details className="game-details"><summary>Game rules and calculation assumptions</summary>
        <p>Try up to three different designs per run. Earn one star for meeting the target, one more for clearing it in two tests or fewer, and one more for clearing it without a hint. Replays keep your best score.</p><p>{challenge.assumption}</p>
      </details>
    </div>
    <footer><small>Progress saves in this browser.</small><button className="game-lesson" onClick={onRead}>Read the full lesson<ArrowRight size={14} /></button></footer>
  </article>;
}

function missDistance(level: Level, value: number, unit: string) {
  const { min, max } = level.bound;
  if (min !== undefined && value < min) return numberText(min - value) + ' ' + unit + ' below target';
  return numberText(value - max!) + ' ' + unit + ' above target';
}
