import { readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
function command(program, args, input) {
  const r = spawnSync(program, args, {cwd:root,input,encoding:'utf8',timeout:180000});
  if (r.status !== 0) throw new Error(`${program} ${args[0]} failed: ${r.stderr?.slice(-600)}`);
  return r.stdout;
}
const invocation = command('systemctl', ['--user','show','esp32-camera-tunnel','--property=InvocationID','--value']).trim();
if (!/^[a-f0-9]{32}$/.test(invocation)) throw new Error('El túnel todavía no está activo');
const journal = command('journalctl', ['--user',`_SYSTEMD_INVOCATION_ID=${invocation}`,'--no-pager','-o','cat']);
const bridgeUrl = journal.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0];
if (!bridgeUrl) throw new Error('El túnel todavía no tiene dirección');
const envPath = new URL('.env.local', import.meta.url);
const original = readFileSync(envPath, 'utf8');
const env = parseEnv(original);
if (env.BRIDGE_URL === bridgeUrl) { console.log('Dirección del túnel sincronizada'); process.exit(0); }
const response = await fetch(`${bridgeUrl}/capture`, {headers:{Authorization:`Bearer ${env.BRIDGE_TOKEN}`},signal:AbortSignal.timeout(15000)});
if (!response.ok || !response.headers.get('content-type')?.includes('image/jpeg')) throw new Error('El nuevo túnel no entrega imágenes');
await response.arrayBuffer();
console.log('Actualizando dirección del túnel en Vercel');
command('vercel',['env','add','BRIDGE_URL','production','--force'],bridgeUrl);
command('vercel',['deploy','--prod','--yes']);
const updated = original.replace(/^BRIDGE_URL=.*$/m, `BRIDGE_URL=${bridgeUrl}`);
writeFileSync(envPath, updated === original && !/^BRIDGE_URL=/m.test(original) ? original+`\nBRIDGE_URL=${bridgeUrl}\n` : updated,{mode:0o600});
console.log('Visor actualizado con el túnel activo');
