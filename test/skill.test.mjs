import test from 'node:test';
import assert from 'node:assert/strict';
import { Context } from '@deepseek-ai/cordis';
import { SkillRegistry } from '@deepseek-ai/dsh-skill';
import * as plugin from '../index.mjs';

test('DSH lists the bundled layout and loads its body on demand', async t => {
  const ctx = new Context();
  t.after(() => ctx.fiber.dispose());
  await ctx.plugin(SkillRegistry);
  await ctx.plugin(plugin);
  const summaries = await ctx.skills.list();
  assert.deepEqual(summaries.map(s => s.name), ['poster-layout']);
  assert.equal(summaries[0].content, undefined);
  assert.ok(summaries[0].whenToUse?.trim());
  const skill = await ctx.skills.get('poster-layout');
  assert.equal(skill.invocation.userInvocable, true);
  assert.equal(skill.invocation.modelInvocable, true);
  assert.match(skill.content, /周末修理铺/);
  assert.equal(await ctx.skills.get('unrelated'), undefined);
});

test('rejects unrelated locators and respects provider cancellation', async () => {
  const controller = new AbortController();
  let provider;
  plugin.apply({ skills: { registerProvider(create) { provider = create(controller); } } });
  const [item] = await provider.list();
  assert.equal(await provider.get({ ...item, locator: 'other' }), undefined);
  controller.abort();
  await assert.rejects(provider.get(item), { name: 'AbortError' });
});
