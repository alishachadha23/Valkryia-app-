// Feature F: flags. Port of the lab's rule engine (C:\valkryia_models\src\vmlab\rules.py) and its
// z-score change detector (src\vmlab\anomaly.py). Lab winner: z-score against her own baseline, 2 cycles
// in a row beyond 3 SD (results\REPORT.md, Feature F; numbers in results\f_detector_sweep.csv).
//
// SAFETY: every rule shipped is a placeholder with approval_status "pending". Only rules marked
// "approved" (with a named reviewer, a review date and placeholder = false) can ever reach the screen;
// flagsForDisplay() is the only function screens may call, and it never returns anything else.
import C from './constants.json';
import shippedRules from './rules.json';

export type Urgency = 'info' | 'routine' | 'soon' | 'urgent';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'retired';
export type Rule = {
  rule_id: string;
  version: number;
  condition: unknown;
  urgency: Urgency;
  message_template: string;
  suggested_tests: string[];
  specialist: string;
  medical_source: string;
  approval_status: ApprovalStatus;
  placeholder: boolean;
  reviewer?: string | null;
  reviewed_on?: string | null;
};
export type Flag = {
  rule_id: string;
  version: number;
  urgency: Urgency;
  message: string;
  suggested_tests: string[];
  specialist: string;
  approval_status: ApprovalStatus;
};
type Facts = Record<string, unknown>;

const ALLOWED_OPS = new Set([
  'var', 'missing', '==', '!=', '<', '<=', '>', '>=', 'and', 'or', '!', 'if', '+', '-', '*', '/', 'in', 'min', 'max',
]);
const URGENCIES = new Set(['info', 'routine', 'soon', 'urgent']);
const STATUSES = new Set(['pending', 'approved', 'rejected', 'retired']);

/** Same checks as the lab's Pydantic model. Throws on an invalid rule. */
export function validateRule(r: Rule): Rule {
  const fail = (m: string) => { throw new Error(`rule ${r?.rule_id ?? '?'}: ${m}`); };
  if (!/^[a-z0-9_]+$/.test(r.rule_id ?? '')) fail('bad rule_id');
  if (!Number.isInteger(r.version) || r.version < 1) fail('bad version');
  if (!URGENCIES.has(r.urgency)) fail('bad urgency');
  if (!STATUSES.has(r.approval_status)) fail('bad approval_status');
  for (const k of ['message_template', 'specialist', 'medical_source'] as const) if (typeof r[k] !== 'string') fail(`missing ${k}`);
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') {
      for (const [k, v] of Object.entries(x)) {
        if (!ALLOWED_OPS.has(k)) fail(`unknown JsonLogic operator: ${k}`);
        walk(v);
      }
    }
  };
  walk(r.condition);
  if (r.approval_status === 'approved' && (!r.reviewer || !r.reviewed_on || r.placeholder !== false))
    fail('an approved rule needs a reviewer, a review date and placeholder = false');
  return r;
}

export function loadRules(raw: unknown[] = shippedRules as unknown[]): Rule[] {
  const rules = raw.map((r) => validateRule(r as Rule));
  const ids = rules.map((r) => `${r.rule_id}@${r.version}`);
  if (new Set(ids).size !== ids.length) throw new Error('duplicate rule_id + version');
  return rules;
}

// ------------------------------------------------------------------ JsonLogic (the allowed subset)
const truthy = (v: unknown) => (Array.isArray(v) ? v.length > 0 : !!v);
const getVar = (facts: Facts, key: unknown, dflt: unknown = null) => {
  if (key === null || key === undefined || key === '') return facts;
  let cur: unknown = facts;
  for (const part of String(key).split('.')) {
    if (cur === null || cur === undefined || typeof cur !== 'object') return dflt;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur === undefined ? dflt : cur;
};

export function jsonLogic(rule: unknown, facts: Facts): unknown {
  if (Array.isArray(rule)) return rule.map((r) => jsonLogic(r, facts));
  if (rule === null || typeof rule !== 'object') return rule;
  const [op] = Object.keys(rule);
  if (!ALLOWED_OPS.has(op)) throw new Error(`unknown JsonLogic operator: ${op}`);
  let raw = (rule as Record<string, unknown>)[op];
  if (!Array.isArray(raw)) raw = [raw];
  const args = raw as unknown[];
  if (op === 'if') {
    let i = 0;
    for (; i + 1 < args.length; i += 2) if (truthy(jsonLogic(args[i], facts))) return jsonLogic(args[i + 1], facts);
    return i < args.length ? jsonLogic(args[i], facts) : null;
  }
  if (op === 'and') {
    let v: unknown = true;
    for (const a of args) { v = jsonLogic(a, facts); if (!truthy(v)) return v; }
    return v;
  }
  if (op === 'or') {
    let v: unknown = false;
    for (const a of args) { v = jsonLogic(a, facts); if (truthy(v)) return v; }
    return v;
  }
  const v = args.map((a) => jsonLogic(a, facts));
  /* eslint-disable eqeqeq */
  switch (op) {
    case 'var': return getVar(facts, v[0], v[1] ?? null);
    case 'missing': {
      const keys = (Array.isArray(v[0]) ? v[0] : v) as unknown[];
      return keys.filter((k) => { const x = getVar(facts, k); return x === null || x === undefined || x === ''; });
    }
    case '==': return v[0] == v[1];
    case '!=': return v[0] != v[1];
    case '<': return v.length === 3 ? (v[0] as number) < (v[1] as number) && (v[1] as number) < (v[2] as number) : (v[0] as number) < (v[1] as number);
    case '<=': return v.length === 3 ? (v[0] as number) <= (v[1] as number) && (v[1] as number) <= (v[2] as number) : (v[0] as number) <= (v[1] as number);
    case '>': return (v[0] as number) > (v[1] as number);
    case '>=': return (v[0] as number) >= (v[1] as number);
    case '!': return !truthy(v[0]);
    case '+': return v.reduce((s: number, x) => s + Number(x), 0);
    case '*': return v.reduce((s: number, x) => s * Number(x), 1);
    case '-': return v.length === 1 ? -Number(v[0]) : Number(v[0]) - Number(v[1]);
    case '/': return Number(v[0]) / Number(v[1]);
    case 'min': return Math.min(...v.map(Number));
    case 'max': return Math.max(...v.map(Number));
    case 'in': return Array.isArray(v[1]) ? v[1].includes(v[0]) : String(v[1] ?? '').includes(String(v[0]));
  }
  /* eslint-enable eqeqeq */
  throw new Error(`unknown JsonLogic operator: ${op}`);
}

const varsOf = (cond: unknown): string[] => {
  const out = new Set<string>();
  const walk = (x: unknown) => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') {
      for (const [k, val] of Object.entries(x)) {
        if (k === 'var') out.add(Array.isArray(val) ? String(val[0]) : String(val));
        else walk(val);
      }
    }
  };
  walk(cond);
  return [...out].sort();
};

const fill = (tpl: string, facts: Facts) =>
  tpl.replace(/\{(\w+)\}/g, (m, k) => (facts[k] === undefined || facts[k] === null ? m : String(facts[k])));

/** All flags raised by these rules. includePending is for tests and research only. */
export function evaluateRules(rules: Rule[], facts: Facts, includePending = false): Flag[] {
  const flags: Flag[] = [];
  for (const r of rules) {
    if (r.approval_status !== 'approved' && !(includePending && r.approval_status === 'pending')) continue;
    if ((jsonLogic({ missing: varsOf(r.condition) }, facts) as unknown[]).length) continue; // missing facts never flag
    if (truthy(jsonLogic(r.condition, facts)))
      flags.push({
        rule_id: r.rule_id, version: r.version, urgency: r.urgency, message: fill(r.message_template, facts),
        suggested_tests: r.suggested_tests, specialist: r.specialist, approval_status: r.approval_status,
      });
  }
  return flags;
}

/** The ONLY entry point for screens. Re-checks every flag: nothing but an approved, reviewed,
 * non-placeholder rule can come out of here. */
export function flagsForDisplay(facts: Facts, rules: Rule[] = loadRules()): Flag[] {
  const ok = new Map(
    rules
      .filter((r) => r.approval_status === 'approved' && r.placeholder === false && !!r.reviewer && !!r.reviewed_on)
      .map((r) => [`${r.rule_id}@${r.version}`, r]),
  );
  return evaluateRules([...ok.values()], facts, false).filter((f) => ok.has(`${f.rule_id}@${f.version}`));
}

// ------------------------------------------------------------------ z-score change detector
const ZC = C.feature_f;

/** Index of the first cycle completing `consecutive` cycles in a row more than thr SDs from her baseline
 * (median and SD of her first `base` cycles, SD floored), else null. Same as anomaly.zscore_alarm. */
export function zscoreAlarm(
  x: number[], thr = ZC.z_threshold.value, base = ZC.baseline_cycles.value, consecutive = ZC.consecutive.value,
): number | null {
  if (x.length <= base) return null;
  const b = x.slice(0, base);
  const s = [...b].sort((p, q) => p - q);
  const m = s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const bm = b.reduce((p, q) => p + q, 0) / b.length;
  const sd = b.length > 1 ? Math.sqrt(b.reduce((p, q) => p + (q - bm) ** 2, 0) / (b.length - 1)) : ZC.sd_floor.value;
  const sdf = Math.max(sd, ZC.sd_floor.value);
  let run = 0;
  for (let i = base; i < x.length; i++) {
    run = Math.abs(x[i] - m) / sdf > thr ? run + 1 : 0;
    if (run >= consecutive) return i;
  }
  return null;
}
