export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.BRIDGE_URL || !process.env.BRIDGE_TOKEN) return res.status(503).end('Puente pendiente');
  try {
    const upstream = await fetch(new URL('/capture', process.env.BRIDGE_URL), {
      headers: { Authorization: `Bearer ${process.env.BRIDGE_TOKEN}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) return res.status(502).end('Cámara no disponible');
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (!upstream.headers.get('content-type')?.includes('image/jpeg') || bytes.length > 2000000) return res.status(502).end('Imagen inválida');
    res.setHeader('Content-Type', 'image/jpeg');
    return res.status(200).send(bytes);
  } catch { return res.status(502).end('Revisa que el PC y la cámara estén encendidos'); }
}
