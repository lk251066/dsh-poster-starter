import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

export const name = 'poster-starter';
export const inject = ['skills'];
const id = 'poster-layout';
const path = fileURLToPath(new URL('./skills/poster-layout/SKILL.md', import.meta.url));

// Only the three plain scalar fields in our own bundled file are accepted.
export async function readSkill(signal) {
  const raw = await readFile(path, { encoding: 'utf8', signal });
  const [header, ...body] = raw.replaceAll('\r\n', '\n').split('\n---\n');
  const fields = Object.fromEntries(header.split('\n').slice(1).map(line => {
    const split = line.indexOf(':');
    return [line.slice(0, split), line.slice(split + 1).trim()];
  }));
  const content = body.join('\n---\n').trim();
  if (!header.startsWith('---\n') || fields.name !== id || !fields.description ||
      !fields.whenToUse || !content) throw new Error('Invalid bundled poster skill');
  return {
    name: id, description: fields.description, whenToUse: fields.whenToUse,
    path, provider: name, source: 'bundled', content,
    invocation: { modelInvocable: true, userInvocable: true },
    resourceBase: { kind: 'directory', path: dirname(path) },
  };
}

export function apply(ctx) {
  ctx.skills.registerProvider(control => {
    const load = options => readSkill(options?.signal
      ? AbortSignal.any([control.signal, options.signal]) : control.signal);
    return {
      name,
      async list(options) {
        const { content, ...summary } = await load(options);
        return [{ ...summary, rank: 600, locator: id }];
      },
      async get(candidate, options) {
        if (candidate.name !== id || candidate.locator !== id) return undefined;
        return load(options);
      },
    };
  });
}
