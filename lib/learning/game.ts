import { challenges, evaluateDesign } from './challenges';
import { available, levels, type Axis, type Choice, type Pair } from './levels';

export const choices = [0, 1, 2] as const;
export const testLimit = 3;

export type Run = {
  round: number;
  draft: Pair;
  tests: Pair[];
  hinted: boolean;
  bestStars: number;
};
export type Campaign = { active: Choice; runs: [Run, Run, Run] };
export type GameAction =
  | { type: 'open'; destination: Choice }
  | { type: 'choose'; axis: Axis; choice: Choice }
  | { type: 'test'; design: Pair }
  | { type: 'hint' | 'replay' };

export function testDesign(id: string, index: Choice, pair: Pair) {
  return evaluateDesign(challenges[id], ...pair, levels[id][index].bound);
}

function freshRun(id: string, index: Choice, round = 0, bestStars = 0): Run {
  const level = levels[id][index];
  for (const first of choices) {
    for (const second of choices) {
      if (available(level, 0, first) && available(level, 1, second) && !testDesign(id, index, [first, second]).met) {
        return { draft: [first, second], tests: [], bestStars, round, hinted: false };
      }
    }
  }
  throw Error('Missing starting design for ' + id + ' level ' + (index + 1));
}

export function newCampaign(id: string): Campaign {
  return { active: 0, runs: [freshRun(id, 0), freshRun(id, 1), freshRun(id, 2)] };
}

export function sameDesign(a: Pair, b: Pair) {
  return a[0] === b[0] && a[1] === b[1];
}

export function statusOf(id: string, index: Choice, run: Run) {
  const last = run.tests.at(-1);
  if (last && testDesign(id, index, last).met) return 'won';
  return run.tests.length >= testLimit ? 'exhausted' : 'playing';
}

export function earnedStars(run: Run) {
  return 1 + Number(run.tests.length <= 2) + Number(!run.hinted);
}

export function isUnlocked(campaign: Campaign, index: Choice) {
  return index === 0 || campaign.runs[index - 1].bestStars > 0;
}

// Apply the action to the latest browser transaction. Late clicks from an old
// level or a replay cannot consume tests or overwrite another tab's best score.
export function play(id: string, campaign: Campaign, index: Choice, round: number, action: GameAction): Campaign {
  const run = campaign.runs[index];
  if (index !== campaign.active || run.round !== round) return campaign;
  if (action.type === 'open') {
    return isUnlocked(campaign, action.destination) ? { ...campaign, active: action.destination } : campaign;
  }
  const status = statusOf(id, index, run);
  let next: Run;
  if (action.type === 'replay') {
    if (status === 'playing') return campaign;
    next = freshRun(id, index, round + 1, run.bestStars);
  } else {
    if (status !== 'playing') return campaign;
    if (action.type === 'hint') {
      next = { ...run, hinted: true };
    } else if (action.type === 'choose') {
      if (!available(levels[id][index], action.axis, action.choice)) return campaign;
      const draft: Pair = [...run.draft];
      draft[action.axis] = action.choice;
      next = { ...run, draft };
    } else if (action.type === 'test') {
      if (!sameDesign(run.draft, action.design) || run.tests.some(pair => sameDesign(pair, action.design))) return campaign;
      next = { ...run, tests: [...run.tests, [...run.draft]] };
      if (testDesign(id, index, run.draft).met) next.bestStars = Math.max(run.bestStars, earnedStars(next));
    } else {
      return campaign;
    }
  }
  const runs: Campaign['runs'] = [...campaign.runs];
  runs[index] = next;
  return { ...campaign, runs };
}
