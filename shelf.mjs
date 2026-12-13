import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Bounded to small shelving jobs. Each index is a physical bin.
export function plan({length, gap, widths}) {
  const valid = (n, low) => Number.isSafeInteger(n) && n >= low && n <= 20000;
  if (!valid(length, 1) || !valid(gap, 0) || !Array.isArray(widths) ||
      widths.length > 60 || !Array.from(widths).every(w => valid(w, 1))) {
    throw new RangeError('Provide up to 60 positive bin widths; integer mm only, max 20000; gap may be zero.');
  }
  const cap = length + gap;
  const needed = widths.reduce((t,w) => t + w + gap, 0);
  const min = Math.max(0, needed - cap);
  if (min > cap) return {fits:false, excessMm:min - cap};
  const parent = new Int32Array(cap + 1).fill(-1);
  parent[0] = -2;
  for (const [i,w] of widths.entries()) {
    const step = w + gap;
    for (let s = cap; s >= step; --s) {
      if (parent[s] === -1 && parent[s-step] !== -1) parent[s] = i;
    }
  }
  let best = cap;
  while (parent[best] === -1) --best;
  if (best < min) return {fits:false, adjustedInterval:[min,cap], bestReachable:best};
  const first = new Set();
  for (let s = best; s > 0;) {
    const i = parent[s];
    first.add(i);
    s -= widths[i] + gap;
  }
  const rows = [true,false].map(inFirst => {
    const ids = widths.map((_,i) => i).filter(i => first.has(i) === inFirst);
    const used = ids.reduce((sum,i) => sum + widths[i], 0) + Math.max(0,ids.length-1)*gap;
    return {ids, used, spare:length-used};
  });
  return {fits:true,rows};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(plan(JSON.parse(readFileSync(0,'utf8'))), null, 2));
}
