// A minimal local-only server for checking a Pages build under a repository subpath.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep, join } from 'node:path';
const root = resolve('dist');
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const port = Number(process.env.PORT || 4322);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (base && !path.startsWith(base + '/')) { res.writeHead(404).end(); return; }
    path = path.slice(base.length);
    let file = resolve(root, '.' + path);
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(content);
  } catch { res.writeHead(404, { 'Content-Type': 'text/html' }); res.end(await readFile(join(root, '404.html')).catch(() => '404')); }
}).listen(port, '127.0.0.1', () => console.log(`Static QA: http://127.0.0.1:${port}${base}/`));
