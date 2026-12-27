import { describe, expect, it } from 'vitest';
import shipped from './rules.json';
import { evaluateRules, flagsForDisplay, jsonLogic, loadRules, validateRule, zscoreAlarm, type Rule } from './flags';

const rules = loadRules();
const fire = { days_since_last_period: 200, cycles_logged: 6, median_cycle_length: 18, change_detector_alarm: true };

describe('Feature F: flags', () => {
  it('ships only pending placeholder rules', () => {
    expect(rules.length).toBe(shipped.length);
    rules.forEach((r) => { expect(r.approval_status).toBe('pending'); expect(r.placeholder).toBe(true); });
  });
  it('pending rules stay silent on screen, even when their conditions are met', () => {
    expect(evaluateRules(rules, fire, true).length).toBe(rules.length); // they would fire in research mode
    expect(flagsForDisplay(fire)).toEqual([]);
    expect(flagsForDisplay(fire, rules)).toEqual([]);
  });
  it('only an approved, reviewed, non-placeholder rule can reach the screen', () => {
    const base = rules[0];
    const approved: Rule = { ...base, approval_status: 'approved', placeholder: false, reviewer: 'Dr Test', reviewed_on: '2027-01-01' };
    expect(flagsForDisplay(fire, [approved]).map((f) => f.rule_id)).toEqual([base.rule_id]);
    // a rule that claims approval without review is rejected at load time and filtered at display time
    const fake = { ...base, approval_status: 'approved' as const, placeholder: true };
    expect(() => validateRule(fake)).toThrow();
    expect(flagsForDisplay(fire, [fake])).toEqual([]);
    for (const status of ['pending', 'rejected', 'retired'] as const)
      expect(flagsForDisplay(fire, [{ ...approved, approval_status: status }])).toEqual([]);
  });
  it('missing facts never raise a flag', () => expect(evaluateRules(rules, {}, true)).toEqual([]));
  it('refuses unknown JsonLogic operators', () => {
    expect(() => validateRule({ ...rules[0], condition: { eval: ['x'] } })).toThrow();
    expect(() => jsonLogic({ eval: [1] }, {})).toThrow();
  });
  it('evaluates JsonLogic like the lab', () => {
    expect(jsonLogic({ and: [{ '>=': [{ var: 'a' }, 3] }, { '<': [{ var: 'b' }, 21] }] }, { a: 3, b: 20 })).toBe(true);
    expect(jsonLogic({ if: [{ '>': [{ var: 'a' }, 1] }, 'big', 'small'] }, { a: 0 })).toBe('small');
    expect(jsonLogic({ missing: ['a', 'b'] }, { a: 1 })).toEqual(['b']);
  });
  it('z-score detector needs 2 cycles in a row beyond 3 SD of her first 4', () => {
    expect(zscoreAlarm([28, 29, 27, 28, 45])).toBeNull();
    expect(zscoreAlarm([28, 29, 27, 28, 45, 46])).toBe(5);
    expect(zscoreAlarm([28, 29, 27])).toBeNull();
  });
});
