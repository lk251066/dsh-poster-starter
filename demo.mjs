import { readFile } from 'node:fs/promises';
import { readSkill } from './index.mjs';
import { checkCopy } from './skills/poster-layout/scripts/check-copy.mjs';

const examples = new Map([['event', 'brief'], ['banner', 'banner'], ['long', 'long']]);
const file = examples.get(process.argv[2] ?? 'event');
if (!file || process.argv.length > 3) {
  console.error('Usage: node demo.mjs [event|banner|long]');
  process.exitCode = 2;
} else {
  const read = async name => JSON.parse(await readFile(new URL('./examples/' + name + '.json', import.meta.url), 'utf8'));
  const skill = await readSkill();
  const brief = await read(file);
  const plan = await read(file + '.plan');
  const { errors, pending } = checkCopy(brief, plan);
  if (!process.argv[2]) console.log(skill.content, '\n\n## Brief\n', JSON.stringify(brief, null, 2));
  console.log('\n' + brief.medium + ' · ' + brief.audience);
  console.log('排版示例（离线预写）');
  for (const item of plan.layout) {
    console.log('  ' + item.region + ' [' + item.scale + '× ' + item.align + ']  ' + item.text);
  }
  console.log(plan.composition);
  console.log('图层 · ' + plan.layers.join(' / '));
  console.log('待确认 · ' + pending.join(' / '));
  console.log('实稿复核 · ' + plan.checks.join(' '));
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else {
    console.log('原文与顺序已核对。待确认 ' + pending.length + ' 项。');
  }
}
