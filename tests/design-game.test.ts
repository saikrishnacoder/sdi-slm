import { describe, expect, it } from 'vitest';
import curriculum from '@/data/curriculum.json';
import { challenges } from '@/lib/learning/challenges';
import { available, levels, type Pair } from '@/lib/learning/levels';
import { choices, isUnlocked, newCampaign, play, statusOf, testDesign, type Campaign, type GameAction } from '@/lib/learning/game';

function act(c: Campaign, action: GameAction) {
  return play('energy', c, c.active, c.runs[c.active].round, action);
}
function testPair(c: Campaign, design: Pair) {
  c = act(c, { type: 'choose', axis: 0, choice: design[0] });
  c = act(c, { type: 'choose', axis: 1, choice: design[1] });
  return act(c, { type: 'test', design });
}

describe('campaign coverage', () => {
  const ids = curriculum.modules.map(m => m.id).sort();
  it('gives every course module its own three design briefs', () => {
    expect(Object.keys(challenges).sort()).toEqual(ids);
    expect(Object.keys(levels).sort()).toEqual(ids);
  });
  for (const id of ids) {
    it(id + ' has three playable levels with attainable targets and meaningful misses', () => {
      expect(new Set(levels[id].map(l => l.brief)).size).toBe(3);
      const campaign = newCampaign(id);
      for (const index of choices) {
        const outcomes = [];
        for (const a of choices) for (const b of choices) {
          if (!available(levels[id][index], 0, a) || !available(levels[id][index], 1, b)) continue;
          const result = testDesign(id, index, [a, b]);
          expect(Number.isFinite(result.result)).toBe(true);
          expect(result.readings.every(r => Number.isFinite(r.value))).toBe(true);
          outcomes.push(result.met);
        }
        expect(outcomes).toContain(true);
        expect(outcomes).toContain(false);
        expect(testDesign(id, index, campaign.runs[index].draft).met).toBe(false);
      }
    });
  }
});

describe('turns, unlocks and high scores', () => {
  it('enforces locked choices, locked levels and stale or duplicate tests', () => {
    let c = newCampaign('energy');
    expect(act(c, { type: 'open', destination: 1 })).toBe(c);
    expect(act(c, { type: 'choose', axis: 0, choice: 2 })).toBe(c);
    expect(act(c, { type: 'test', design: [1, 1] })).toBe(c);
    c = testPair(c, [0, 0]);
    expect(act(c, { type: 'test', design: [0, 0] })).toBe(c);
    expect(c.runs[0].tests).toHaveLength(1);
  });
  it('awards each star by its rule, keeps bests on replay and resumes from serialised state', () => {
    let c = testPair(newCampaign('energy'), [1, 0]);
    expect(c.runs[0].bestStars).toBe(3);
    expect(isUnlocked(c, 1)).toBe(true);
    c = act(c, { type: 'replay' });
    expect(play('energy', c, 0, 0, { type: 'test', design: [0, 0] })).toBe(c);
    expect(c.runs[0].bestStars).toBe(3);
    c = act(c, { type: 'open', destination: 1 });
    c = act(c, { type: 'hint' });
    c = testPair(c, [0, 0]);
    c = testPair(c, [0, 1]);
    c = testPair(JSON.parse(JSON.stringify(c)), [2, 1]);
    expect(c.runs[1].bestStars).toBe(1);
    expect(isUnlocked(c, 2)).toBe(true);
    expect(statusOf('energy', 1, c.runs[1])).toBe('won');
    c = act(c, { type: 'replay' });
    c = testPair(c, [2, 1]);
    expect(c.runs[1].bestStars).toBe(3);
  });
  it('offers a fresh run after the third miss', () => {
    let c = newCampaign('energy');
    for (const b of choices) c = testPair(c, [0, b]);
    expect(statusOf('energy', 0, c.runs[0])).toBe('exhausted');
    expect(testPair(c, [1, 1])).toBe(c);
    c = act(c, { type: 'replay' });
    expect(c.runs[0].tests).toHaveLength(0);
    expect(isUnlocked(c, 1)).toBe(false);
    expect(statusOf('energy', 0, c.runs[0])).toBe('playing');
  });
});
