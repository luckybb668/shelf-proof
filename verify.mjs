import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

const here=resolve(process.argv[2]||'.');
const read=name=>readFileSync(join(here,name));
const json=name=>JSON.parse(read(name));
const img=read('skills.v5');
const pin=json('pin.json');
assert.equal(createHash('sha256').update(img).digest('hex'),pin.sha256);
const tmp=mkdtempSync(join(tmpdir(),'shelf-verify-'));
function receipt(action,path){
  const r=spawnSync(process.execPath,[
    resolve('node_modules/@knolo/cli/bin/knolo.mjs'),'receipt',action,
    join(here,'query.json'),'--pack',path
  ],{encoding:'utf8',timeout:30000,env:{...process.env,HOME:tmp,USERPROFILE:tmp}});
  if(r.error)throw r.error;
  return r;
}
for(const verb of ['verify','cite']){
  const r=receipt(verb,join(here,'skills.v5'));
  assert.equal(r.status,0,r.stderr);
  const actual=JSON.parse(r.stdout);
  assert.deepEqual(actual,json(verb+'.txt'));
  const data=actual.pack??actual;
  assert.equal(data.stateRoot,pin.stateRoot);
  assert.equal(data.byteSha256,pin.sha256);
  console.log(r.stdout);
}
const tampered=join(tmp,'altered.v5');
img[Math.floor(img.length/2)]^=1;
writeFileSync(tampered,img);
for(const verb of ['verify','cite']){
  const result=receipt(verb,tampered);
  assert.ok(Number.isInteger(result.status) && result.status!==0);
  if(verb==='cite')assert.equal(result.stdout.trim(),'');
}
console.log('One-bit change rejected by verify and cite.');
