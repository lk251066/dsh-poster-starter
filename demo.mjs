import { readFile } from 'node:fs/promises';
import { readSkill } from './index.mjs';

const skill = await readSkill();
const brief = await readFile(new URL('./examples/brief.json', import.meta.url), 'utf8');
console.log(skill.content, '\n\n## Brief\n', brief);
