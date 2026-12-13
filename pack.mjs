import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {mkdtempSync,mkdirSync,readFileSync,copyFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';

const temp=mkdtempSync(join(tmpdir(),'shelf-proof-'));
const env={...process.env,HOME:temp,USERPROFILE:temp};
const bin=(pkg,name)=>resolve('node_modules/@knolo',pkg,'bin',name+'.mjs');
const cli=bin('cli','knolo'), box=bin('box','knolo-box');
const run=(tool,...args)=>execFileSync(process.execPath,[tool,...args],{env,cwd:temp,encoding:'utf8',timeout:30000});
const boxCfg=join(temp,'box.config.json'), cfg=join(temp,'reader.json');
const image=join(temp,'.knolo','box','skills.v5');
const output=resolve(process.argv[2]||'build');
mkdirSync(output);
mkdirSync(join(temp,'empty'));
for(const name of ['gap','proof','twins']){
  const source=join(temp,'skills',name);
  mkdirSync(source,{recursive:true});
  copyFileSync(name+'.md', join(source,'SKILL.md'));
}
run(box,'init','--config',boxCfg,'--skills',join(temp,'skills'),'--managed-skills',join(temp,'empty'),'--agent','publisher');
run(box,'build','--config',boxCfg);
run(box,'export','--config',boxCfg,'--out',output,'--license','Apache-2.0');
const {sha256,stateRoot}=JSON.parse(readFileSync(join(temp,'.knolo','box','pins.json'))).scopes.skills;
assert.ok(sha256 && stateRoot);
writeFileSync(join(output,'pin.json'), JSON.stringify({sha256,stateRoot},null,2)+'\n');
assert.deepEqual(readFileSync(image),readFileSync(join(output,'skills.v5')));
const audit=join(temp,'audit');
mkdirSync(audit);
run(cli,'mount','add','sha256:'+sha256,'--path',image,'--policy',join(temp,'.knolo','box','policy.json'),'--config',cfg,'--id','skills','--agent','receiver','--audit-dir',audit);
const mcp=spawn(process.execPath,[bin('mcp','knolo-mcp'),'--config',cfg],{env,cwd:temp,stdio:['pipe','pipe','inherit']});
const timer=setTimeout(()=>mcp.kill(),30000);
const lines=createInterface({input:mcp.stdout})[Symbol.asyncIterator]();
const send=msg=>mcp.stdin.write(JSON.stringify({jsonrpc:'2.0',...msg})+'\n');
async function call(id,method,params){
  send({id,method,params});
  for(;;){
    const line=await lines.next();
    assert.ok(!line.done,'MCP stopped before replying');
    const msg=JSON.parse(line.value);
    if(msg.id!==id)continue;
    assert.ok(!msg.error && !msg.result?.isError,JSON.stringify(msg));
    return msg.result;
  }
}
try{
  await call(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'shelf-proof',version:'1.0.0'}});
  send({method:'notifications/initialized'});
  const query='reachable subset certificate';
  const result=await call(2,'tools/call',{name:'knolo_search',arguments:{query,imageIds:['skills']}});
  const {hits,receipts}=result.structuredContent;
  assert.match(hits[0].excerpt,/reachable subset certificate/i);
  const bundle=join(output,'query.json');
  run(cli,'receipt','export',receipts[0].receiptId,'--config',cfg,'--redact','--out',bundle);
  for(const verb of ['verify','cite']){
    const data=run(cli,'receipt',verb,bundle,'--pack',image);
    writeFileSync(join(output,verb+'.txt'),data);
    console.log(data);
  }
}finally{
  clearTimeout(timer);
  mcp.stdin.end();
  mcp.kill();
}
