// Kitchen Perfumery: An Inspired-by Libre Recipe — make.fun.
// One short, simple DIY perfume recipe inspired by Libre's public
// notes, every ingredient in grams for one small bottle, with
// mixing and maceration steps and one patch-test safety note.
// An original inspired-by blend, not the proprietary formula.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CARD = [
  'LIBRE-INSPIRED KITCHEN PERFUME (one 25g bottle, original blend)',
  'Top: mandarin oil 0.6g, blackcurrant bud oil 0.2g, petitgrain oil 0.4g, lavender oil 0.8g.',
  'Heart: orange blossom oil 0.5g, jasmine oil 0.4g.',
  'Base: vanilla extract oil 0.5g, cedar oil 0.4g, musk oil 0.6g, ambergris accord oil 0.2g.',
  'Carrier: perfumer alcohol 20.4g.',
  '1. Weigh base oils into a clean glass bottle, then heart, then top; add alcohol last.',
  '2. Cap, shake gently 30 seconds, rest in a dark cupboard 14 days, shaking once a day.',
  '3. Spray once on a paper strip; if lavender shouts, rest 7 more days before wearing.',
  'Safety: patch-test one drop inside the elbow and wait 24 hours; stop if it itches or reddens.',
].join('\n');

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkCard(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 800) fail(`card is ${chars} characters, gate is 1..800`);
  if (text.trim().length === 0) fail('card must not be blank');
  if (/[\u0000-\u001f\u007f]/.test(text.replaceAll('\n', ''))) {
    fail('card contains control characters');
  }
  const lines = text.split('\n');
  if (lines.length !== 9) fail(`card must be 9 lines, got ${lines.length}`);
  const required = [
    'LIBRE-INSPIRED KITCHEN PERFUME (one 25g bottle',
    'Top: mandarin oil 0.6g',
    'Heart: orange blossom oil 0.5g',
    'Base: vanilla extract oil 0.5g',
    'Carrier: perfumer alcohol 20.4g.',
    '1. Weigh base oils',
    '2. Cap, shake gently 30 seconds, rest in a dark cupboard 14 days',
    '3. Spray once on a paper strip',
    'Safety: patch-test one drop inside the elbow and wait 24 hours',
  ];
  required.forEach((part, i) => {
    if (!lines[i].startsWith(part)) fail(`line ${i + 1} must start with: ${part}`);
  });
  // Every public note present, each weighed in grams.
  const grams = new Map<string, number>();
  // Formula lines only: the title's "25g bottle" is not an ingredient.
  const formula = lines.slice(1, 5).join('\n');
  for (const match of formula.matchAll(/([a-z ]+?) ([\d.]+)g/g)) {
    grams.set(match[1].trim(), Number(match[2]));
  }
  for (const note of ['mandarin oil', 'blackcurrant bud oil', 'petitgrain oil',
    'lavender oil', 'orange blossom oil', 'jasmine oil', 'vanilla extract oil',
    'cedar oil', 'musk oil', 'ambergris accord oil', 'perfumer alcohol']) {
    if (!grams.has(note)) fail(`card is missing weighed note: ${note}`);
  }
  // The formula must sum to the 25g bottle it promises.
  const total = [...grams.values()].reduce((sum, g) => sum + g, 0);
  if (Math.abs(total - 25) > 0.001) fail(`grams sum to ${total}, bottle is 25g`);
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, CARD + '\n', 'utf8');

const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkCard(text);
console.log(`entry.txt written: ${chars}/800 characters`);
console.log(text);
