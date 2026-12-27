// Reads the level files. When one can't be read, it says in one line where, and what to do about it.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDish } from '../src/levels/build.js';

const LEVELS = new URL('../src/levels/', import.meta.url);
// These are ours, a level never touches them.
const OURS = ['build.js', 'daily.js', 'index.js', 'goals.js', 'files.js'];

// { files } or { wrong: ['river.js, line 50, near ...'] }
export async function readFiles(folder = LEVELS) {
  const wrong = [];
  for (const name of readdirSync(folder).filter(f => f.endsWith('.js') && !OURS.includes(f))) {
    const url = new URL(name, folder), said = syntax(url);
    if (said) { wrong.push(`${name}, ${said}`); continue; }
    try { await import(url); } catch (e) { wrong.push(`${name}, ${missingQuotes(e, url)}`); }
  }
  if (wrong.length) return { wrong };
  try { return { files: (await import(new URL('files.js', folder))).FILES }; } catch (e) { return { wrong: [`files.js can't be read: ${e.message}. Each place needs its import line and its name in FILES.`] }; }
}

// Something JavaScript can't read at all.
function syntax(url) {
  const path = fileURLToPath(url), r = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  if (r.status === 0) return null;
  const out = r.stderr.split('\n'), head = out.findIndex(l => /:\d+$/.test(l));
  const line = head < 0 ? 1 : +/:(\d+)$/.exec(out[head])[1], col = head < 0 ? 0 : Math.max(0, (out[head + 2] || '').indexOf('^'));
  return explain(readFileSync(path, 'utf8').split('\n'), line, col, (/^\w*Error: (.*)$/m.exec(r.stderr) || [])[1] || '');
}

// A word without quotes, like pace: normal
function missingQuotes(e, url) {
  const at = new RegExp(url.href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':(\\d+)').exec(e.stack || ''), word = (/^(\S+) is not defined$/.exec(e.message) || [])[1];
  const where = at ? `line ${at[1]}` : 'some line';
  return word ? `${where}: ${word} needs quotes around it: '${word}'.` : `${where} can't be read: ${e.message}.`;
}

// lines = the file, line = 1 is the first, col = where Node stopped.
export function explain(lines, line, col, message) {
  const text = lines[line - 1] || '', word = (/^[\p{L}\p{N}_]+|^\S/u.exec(text.slice(col)) || [''])[0], before = text.slice(0, col).trimEnd();
  const where = `line ${line}${word ? `, near ${word}` : ''}: `, last = before.slice(-1);
  const above = () => { let n = line - 1; while (n > 0 && !lines[n - 1].trim()) n--; return n; };
  const start = () => { let n = line; while (n > 0 && !/^\s*\{ ?n:/.test(lines[n - 1])) n--; return n; };

  if (/[‘’“”]/.test(text)) return `${where}these quotes are curly, from a phone or a text program. Write straight ones: '`;
  if (oddQuotes(text)) return `${where}a quote ' is missing or one too many. A title with ' in it goes in double quotes: "Butta's Day"`;
  if (/Unexpected end of input/.test(message)) return `line ${lines.length}: the file ends too early. A } or ] is missing somewhere above. The last level starts on line ${start() || 1}.`;
  if (word === ':' && /^\s*\w+$/.test(before)) return `line ${line} starts with ${before.trim()}, but a level starts with { n: Did you copy only a part of one?`;
  if (!before && word === '{') return `line ${above()}: a comma is missing at the end of this line.`;
  if (/[\p{L}]/u.test(last) && /^[\p{L}]/u.test(word)) {
    const first = /[\p{L}\p{N}_]+$/u.exec(before)[0], both = first + word;
    return `${where}'${first} ${word}' has a space in it. Names are one word${isDish(both) ? `: ${both}` : ', like caphe'}.`;
  }
  if (/^[\p{L}]/u.test(word) && /[\p{N}}\]'"]/u.test(last)) return `${where}a comma is missing before ${word}.`;
  if (/^[\]}]/.test(word)) return `the level on line ${start() || line}: a } or ] is missing or one too many. Count them.`;
  return `${where}something is missing or too much here. Compare it with the line above, comma by comma.`;
}

// Quotes outside of "double quoted" text should come in pairs.
const oddQuotes = text => (text.replace(/"[^"]*"/g, '').replace(/\/\/.*$/, '').match(/'/g) || []).length % 2 === 1 || (text.match(/"/g) || []).length % 2 === 1;
