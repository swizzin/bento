// Refuses an SVG in static/apps that could run or fetch. Every app icon ships
// as its upstream's own bytes, so this check is the only thing between a
// changed upstream and bento's origin. CI runs it after lint; a directory
// argument checks a staged copy before it is moved into place.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'static/apps';

const ELEMENTS = [
  [/<script[\s>]/i, 'a <script> element'],
  [/<foreignObject[\s>]/i, 'a <foreignObject> element']
];
const TAG = /<[^>]*>/g;
const HANDLER = /\son[a-z]+\s*=/i;
const HREF = /(?:xlink:)?href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

/** Everything in one SVG that makes it more than a drawing. */
function faults(source) {
  const found = [];
  for (const [pattern, what] of ELEMENTS) if (pattern.test(source)) found.push(what);
  for (const [tag] of source.matchAll(TAG)) {
    if (HANDLER.test(tag)) found.push('an on* attribute');
    for (const [, double, single] of tag.matchAll(HREF)) {
      const href = double ?? single ?? '';
      if (!href.startsWith('#')) found.push(`a non-fragment href (${href.slice(0, 60)})`);
    }
  }
  return found;
}

let names;
try {
  names = (await readdir(dir)).filter((name) => /\.svg$/i.test(name)).sort();
} catch {
  console.error(`${dir}: not a directory`);
  process.exit(1);
}

const failures = [];
for (const name of names) {
  const found = faults(await readFile(join(dir, name), 'utf8'));
  if (found.length > 0) failures.push(`${join(dir, name)}: ${found.join(', ')}`);
}

if (failures.length > 0) {
  for (const line of failures) console.error(line);
  console.error(`\n${failures.length} of ${names.length} SVGs are not inert drawing.`);
  process.exit(1);
}

console.log(`${names.length} SVGs in ${dir}: no script, no handler, fragment hrefs only.`);
