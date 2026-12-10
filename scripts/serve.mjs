// Serves public/ on http://localhost:8080 the way GitHub Pages does
// (dir/ -> dir/index.html, unknown path -> 404.html). On localhost the
// site's config.js talks to the local API at http://localhost:8000.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../public/', import.meta.url).pathname;
const port = Number(process.env.PORT || 8080);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };

async function resolve(path) {
	let file = normalize(join(root, decodeURIComponent(path)));
	if (!file.startsWith(root)) return null;
	try {
		if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
		await stat(file);
		return file;
	} catch {
		try { await stat(file + '.html'); return file + '.html'; } catch { return null; }
	}
}

createServer(async (req, res) => {
	const path = new URL(req.url, 'http://x').pathname;
	const file = await resolve(path);
	const status = file ? 200 : 404;
	const body = await readFile(file || join(root, '404.html'));
	const type = path.startsWith('/.well-known/') ? 'application/json' : types[extname(file || '404.html')] || 'application/octet-stream';
	res.writeHead(status, { 'Content-Type': type });
	res.end(body);
}).listen(port, () => console.log(`www on http://localhost:${port}`));
