// node tools/levels.mjs check                    finds mistakes in the levels
// node tools/levels.mjs tune                     the bots play everything, then the goals are written down
// node tools/levels.mjs new market "Title"       adds a level at the end of a place
import { readFileSync, writeFileSync } from 'node:fs';
import { readFiles } from './read.mjs';
import { check } from './check.mjs';

const LEVELS = new URL('../src/levels/', import.meta.url), GOALS = new URL('goals.js', LEVELS);
const [, , command, ...rest] = process.argv;

const stop = (list, ...more) => { for (const line of [...list.map(l => '- ' + l), ...more]) console.log(line); process.exitCode = 1; };

const COMMANDS = {
  async check(files) {
    let goals = {};
    try { goals = (await import(GOALS)).GOALS; } catch { return stop(["goals.js can't be read. The tool writes it new: node tools/levels.mjs tune"]); }
    const wrong = check(files, goals);
    if (wrong.length) return stop(wrong, `${wrong.length} to fix.`);
    console.log(`All ${files.reduce((n, f) => n + f.levels.length, 0)} levels are fine.`);
  },
  async tune(files) {
    const wrong = check(files);
    if (wrong.length) return stop(wrong, 'Fix these first, then tune again.');
    await fresh();
    const { tune, tuneDuo, goalsFile, table, duoTable } = await import('./tune.mjs'), { default: duo } = await import('../src/levels/duo.js');
    const result = tune(files), two = tuneDuo(duo);
    writeFileSync(GOALS, goalsFile({ ...result, duo: two.goals }));
    console.log(table(result.rows) + '\n\n' + duoTable(two.rows));
    if (result.notes.length) console.log('\nHave a look at these:\n' + result.notes.map(n => '- ' + n).join('\n'));
    console.log('Goals are in src/levels/goals.js.');
  },
  async new(files) {
    const [place, ...words] = rest, title = words.join(' ').trim(), ids = files.map(f => f.id);
    if (!ids.includes(place) || !title) return stop([], `Like this: node tools/levels.mjs new ${ids[ids.length - 1]} "Lucky Friday". Places: ${ids.join(', ')}.`);
    const before = check(files);
    if (before.length) return stop(before, 'Fix these first, then add a level.');
    await fresh();
    const { addLevel, moveUp } = await import('./new.mjs'), file = new URL(place + '.js', LEVELS);
    const added = addLevel(files, place, title, readFileSync(file, 'utf8'));
    if (added.wrong) return stop([added.wrong]);
    writeFileSync(file, added.text);
    for (const id of added.later) { const f = new URL(id + '.js', LEVELS); writeFileSync(f, moveUp(readFileSync(f, 'utf8'))); }
    if (added.later.length) console.log(`Careful: every level after ${added.n} got the next number, so stars in old saves are off by one there. It's safer to add to ${ids[ids.length - 1]}.`);
    console.log(`Level ${added.n} is in src/levels/${place}.js, line ${added.at}:\n${added.line}\nChange what you like, then run: node tools/levels.mjs tune`);
  },
};

// The game itself reads goals.js. When that file is broken, start with an empty one.
async function fresh() {
  try { await import(GOALS); } catch { writeFileSync(GOALS, 'export const GOALS = {};\nexport const SPEED = {};\nexport const DUO_GOALS = {};\n'); }
}

if (!COMMANDS[command]) console.log('Use check, tune, or new <place> "<title>".');
else {
  const { files, wrong } = await readFiles();
  if (wrong) stop(wrong, 'Fix this first, then try again.');
  else await COMMANDS[command](files);
}
