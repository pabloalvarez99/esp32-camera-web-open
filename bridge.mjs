import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';
const token = process.env.BRIDGE_TOKEN;
if (!token) throw new Error('Falta BRIDGE_TOKEN');
const camera = process.env.CAMERA_URL;
if (!camera) throw new Error('Falta CAMERA_URL');
let pending;
http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const actual = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from(`Bearer ${token}`);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) { res.writeHead(401).end(); return; }
  if (req.url !== '/capture' || req.method !== 'GET') { res.writeHead(404).end(); return; }
  try {
    if (!pending) pending = (async () => {
      const r = await fetch(`${camera}/capture`, {signal: AbortSignal.timeout(8000)});
      if (!r.ok) throw new Error('Cámara desconectada');
      return Buffer.from(await r.arrayBuffer());
    })().finally(() => { pending = undefined; });
    const bytes = await pending;
    res.writeHead(200, {'Content-Type':'image/jpeg'}).end(bytes);
  } catch { res.writeHead(502).end('Cámara desconectada'); }
}).listen(8787, '127.0.0.1', () => console.log('Puente en 127.0.0.1:8787'));
