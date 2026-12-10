// Gate before deploy: the production API must answer GET /api/plans with
// subscription plans, since the pricing and gift pages are built from it.
const base = 'https://api.memorymagnets.love';
const config = await (await import('node:fs/promises')).readFile(new URL('../public/assets/config.js', import.meta.url), 'utf8');

if (!config.includes(`'${base}'`)) {
	console.error(`verify:api failed: public/assets/config.js does not point production at ${base}`);
	process.exit(1);
}

let data;

try {
	const response = await fetch(`${base}/api/plans`, { headers: { Accept: 'application/json' } });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	data = await response.json();
} catch (e) {
	console.error(`verify:api failed: ${base}/api/plans is not answering (${e.message}). Deploy the API first.`);
	process.exit(1);
}

if (!data.subscriptions?.length || !data.gifts?.length) {
	console.error('verify:api failed: /api/plans has no subscriptions or no gifts. Check the Stripe catalog.');
	process.exit(1);
}

console.log(`verify:api ok: ${data.subscriptions.length} plans, ${data.gifts.length} gift terms`);
