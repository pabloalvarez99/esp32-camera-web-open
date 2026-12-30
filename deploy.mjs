import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const values = Object.fromEntries(readFileSync(new URL('.env.local', import.meta.url), 'utf8').trim().split('\n').map(line => {const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)];}));
function run(args,input){const r=spawnSync('vercel',args,{input,encoding:'utf8',stdio:input===undefined?'inherit':['pipe','inherit','inherit']});if(r.status!==0)process.exit(r.status||1);}
run(['link','--yes','--project','esp32-camera-web']);
for(const key of ['BRIDGE_URL','BRIDGE_TOKEN']){if(!values[key])throw new Error(`Falta ${key}`);run(['env','add',key,'production','--force'],values[key]);}
run(['deploy','--prod','--yes']);
