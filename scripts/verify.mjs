// Fails loudly if the site is broken.
// Run before merging to main, which is what GitHub Pages serves.
//  - CNAME and .nojekyll are present (custom domain; .well-known served as-is)
//  - every internal href/src resolves to a file
//  - every page links the three policies Stripe reviewers look for
//  - nothing under .well-known still holds a placeholder
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const problems = [];

async function walk(dir) {
	const out = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (['.git', 'node_modules', 'scripts', 'well-known'].includes(entry.name)) continue;
		const p = join(dir, entry.name);
		out.push(...(entry.isDirectory() ? await walk(p) : [p]));
	}
	return out;
}

async function exists(path) {
	for (const candidate of [path, join(path, 'index.html'), path + '.html']) {
		try { if ((await stat(candidate)).isFile()) return true; } catch {}
	}
	return false;
}

const files = await walk(root);

for (const required of ['CNAME', '.nojekyll', 'index.html', '404.html']) {
	if (!files.includes(join(root, required))) problems.push(`missing ${required}`);
}

for (const file of files.filter((f) => f.endsWith('.html'))) {
	const html = await readFile(file, 'utf8');
	const name = relative(root, file);

	for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
		if (/^(https?:|mailto:|#|data:)/.test(url) || url === '#') continue;
		const path = url.split(/[?#]/)[0];
		if (!(await exists(join(root, path)))) problems.push(`${name}: broken link ${url}`);
	}

	if (!html.includes('http-equiv="refresh"')) {
		for (const policy of ['/terms/', '/privacy/', '/refunds/']) {
			if (!html.includes(`href="${policy}"`)) problems.push(`${name}: no link to ${policy}`);
		}
	}
}

for (const file of files.filter((f) => f.includes('/.well-known/'))) {
	if (/TEAM_ID|BUNDLE_ID|PACKAGE_NAME|SHA256_FINGERPRINT/.test(await readFile(file, 'utf8'))) {
		problems.push(`${relative(root, file)} still has placeholders`);
	}
}

if (problems.length) {
	console.error('verify failed:\n  ' + problems.join('\n  '));
	process.exit(1);
}

console.log(`verify ok: ${files.length} files`);
