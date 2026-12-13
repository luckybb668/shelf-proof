import {test} from 'node:test';
import assert from 'node:assert/strict';
import {plan} from './shelf.mjs';

const job = {length:998, gap:2, widths:[598,498,298,198,198,198]};
test('moving a millimetre changes feasibility at constant total width', () => {
  assert.deepEqual(plan(job).rows.map(r=>r.spare),[0,0]);
  const b=plan({...job,widths:[599,497,298,198,198,198]});
  assert.deepEqual(b,{fits:false,adjustedInterval:[1000,1000],bestReachable:999});
});
test('missing or fractional measurements fail explicitly', () => {
  for (const data of [{gap:null},{widths:[2.8]},{widths:[0]},{length:-1},{widths:Array(61).fill(1)}]) {
    assert.throws(()=>plan({...job,...data}),RangeError);
  }
});
test('check every partition with physical gaps, including empty rows and repeated bins', () => {
  const sums = xs => xs.reduce((a,b)=>a+b,0);
  for (let n=0;n<=5;n++) for(let code=0;code<3**n;code++) {
    const widths = Array.from({length:n},(_,i)=>[1,3,5][Math.floor(code/3**i)%3]);
    for(const length of [4,7,10]) for(const gap of [0,2,5]) {
      const used = xs => sums(xs) + gap * Math.max(0,xs.length-1);
      const feasible = Array.from({length:1<<n},(_,m)=>m).some(m=>
        [0,1].every(bit=>used(widths.filter((_,i)=>((m>>i)&1)===bit))<=length));
      const result=plan({length,gap,widths});
      assert.equal(result.fits,feasible);
      if(result.fits){
        assert.deepEqual(result.rows.flatMap(r=>r.ids).sort(),Object.keys(widths).map(Number));
        for(const row of result.rows){
          assert.equal(row.used,used(row.ids.map(i=>widths[i])));
          assert.ok(row.used<=length);
        }
      }
    }
  }
});
