import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkCopy } from '../skills/poster-layout/scripts/check-copy.mjs';

const root = new URL('../', import.meta.url);
const script = fileURLToPath(new URL('skills/poster-layout/scripts/check-copy.mjs', root));
const read = async file => JSON.parse(await readFile(new URL('examples/' + file + '.json', root), 'utf8'));

for (const [file, mode] of [['brief', 'event'], ['banner', 'banner'], ['long', 'long']]) {
  test(mode + ' preserves every line and keeps open questions visible in the demo', async () => {
    const brief = await read(file);
    const plan = await read(file + '.plan');
    const result = checkCopy(brief, plan);
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.pending, brief.pending);
    assert.ok(result.pending.length > 0);
    const demo = spawnSync(process.execPath, [fileURLToPath(new URL('demo.mjs', root)), mode],
      { cwd: tmpdir(), encoding: 'utf8' });
    assert.equal(demo.status, 0, demo.stderr);
    for (const line of [...brief.copy, ...brief.pending]) assert.ok(demo.stdout.includes(line), line);
  });
}

test('detects changed times, punctuation, case, order, duplicate lines and extra claims', async () => {
  const brief = await read('banner');
  const original = await read('banner.plan');
  for (const alter of [
    rows => { rows[2].text = rows[2].text.replace('19:30', '19:00'); },
    rows => { rows[3].text = rows[3].text.replace('·', '-'); },
    rows => { rows[1].text = rows[1].text.toLowerCase(); },
    rows => { rows[3].text = rows[3].text.replace('7:30 PM', '7:30PM'); },
    rows => rows.reverse(),
    rows => rows.pop(),
    rows => { rows[4] = rows[3]; },
    rows => rows.push({ ...rows[0], text: 'Free gifts' }),
  ]) {
    const draft = structuredClone(original);
    alter(draft.layout);
    assert.ok(checkCopy(brief, draft).errors.length > 0);
  }
});

test('rejects dropped questions, changed units and incomplete layout rows', async () => {
  const brief = await read('long');
  const plan = await read('long.plan');
  const missing = checkCopy(brief, { ...plan, pending: [] });
  assert.equal(missing.errors.length, brief.pending.length);
  assert.deepEqual(missing.pending, brief.pending);
  for (const patch of [
    { text: plan.layout[5].text.replace('1.5 km', '1.5 m') },
    { align: 'unknown' }, { region: ' ' }, { scale: 0 }, { scale: 'small' },
  ]) {
    const draft = structuredClone(plan);
    Object.assign(draft.layout[5], patch);
    assert.equal(checkCopy(brief, draft).errors.length, 1);
  }
  assert.throws(() => checkCopy({ copy: [], pending: [] }, plan));
  assert.throws(() => checkCopy(brief, { layout: [] }));
  assert.ok(checkCopy(brief, { layout: [null], pending: [] }).errors.length > 0);
});

test('CLI distinguishes matches, pending sign-off, altered copy and invalid files', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'poster check '));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const cli = (...args) => spawnSync(process.execPath, [script, 'brief.json', 'plan.json', ...args],
    { cwd: dir, encoding: 'utf8' });
  const brief = await read('brief');
  const plan = await read('brief.plan');
  const save = async () => {
    await writeFile(join(dir, 'brief.json'), '\uFEFF' + JSON.stringify(brief));
    await writeFile(join(dir, 'plan.json'), JSON.stringify(plan));
  };
  await save();
  assert.equal(cli().status, 0);
  assert.equal(cli('--no-pending').status, 1);
  brief.pending = [];
  plan.pending = [];
  await save();
  assert.equal(cli('--no-pending').status, 0);
  plan.layout[1].text = '周日 14:00';
  await save();
  const changed = cli();
  assert.equal(changed.status, 1);
  assert.match(changed.stderr, /row 2/);
  assert.equal(cli('--unknown').status, 2);
  await writeFile(join(dir, 'plan.json'), 'unparseable example');
  const invalid = cli();
  assert.equal(invalid.status, 2);
  assert.ok(!invalid.stderr.includes('unparseable example'));
});
