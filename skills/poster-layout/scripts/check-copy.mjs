import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const strings = values => Array.isArray(values) && values.every(nonempty);

export function checkCopy(brief, plan) {
  if (!strings(brief?.copy) || !brief.copy.length || !strings(brief.pending)) {
    throw new Error('Expected brief.copy (one or more strings) and brief.pending (strings or []).');
  }
  if (!Array.isArray(plan?.layout) || !strings(plan.pending)) {
    throw new Error('Expected plan.layout and plan.pending arrays.');
  }

  const errors = [];
  const rows = Math.max(brief.copy.length, plan.layout.length);
  for (let i = 0; i < rows; i++) {
    const item = plan.layout[i];
    if (i >= brief.copy.length) {
      errors.push('Extra copy at row ' + (i + 1));
    } else if (i >= plan.layout.length) {
      errors.push('Missing copy at row ' + (i + 1));
    } else if (item?.text !== brief.copy[i]) {
      errors.push('Copy differs at row ' + (i + 1));
    }
    if (i < plan.layout.length && (!nonempty(item?.region) || !Number.isFinite(item.scale) ||
        item.scale <= 0 || !['start', 'center', 'end'].includes(item.align))) {
      errors.push('Check region, scale and alignment at row ' + (i + 1));
    }
  }
  for (const [i, item] of brief.pending.entries()) {
    if (!plan.pending.includes(item)) errors.push('Missing pending item ' + (i + 1));
  }
  return { errors, pending: [...new Set([...brief.pending, ...plan.pending])] };
}

async function jsonFile(path) {
  const text = await readFile(path, 'utf8');
  return JSON.parse(text.replace(/^\uFEFF/, ''));
}

async function main(args) {
  const [briefPath, planPath, flag] = args;
  if (args.length < 2 || args.length > 3 || (flag !== undefined && flag !== '--no-pending')) {
    throw new Error('Usage: node check-copy.mjs brief.json plan.json [--no-pending]');
  }
  const brief = await jsonFile(briefPath);
  const plan = await jsonFile(planPath);
  const { errors, pending } = checkCopy(brief, plan);
  if (flag && pending.length) errors.push('Resolve pending items before sign-off.');
  for (const error of errors) console.error(error);
  console.log('rows=' + brief.copy.length + ' errors=' + errors.length + ' pending=' + pending.length);
  if (errors.length) process.exitCode = 1;
}

if (import.meta.main ?? (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error instanceof SyntaxError ? 'Invalid JSON.' : error.message);
    process.exitCode = 2;
  });
}
