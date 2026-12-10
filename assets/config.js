/*
 * Site configuration. The API is the only source of plans and prices (it reads
 * them from Stripe); nothing here holds an amount.
 *
 * On localhost the site talks to the local API; everywhere else to production.
 */
window.MM = {
	apiBase: ['localhost', '127.0.0.1'].includes(location.hostname)
		? 'http://localhost:8000'
		: 'https://api.memorymagnets.love',

	// Store listings. null until the apps are published: the buttons then say "coming soon".
	appStoreUrl: null,
	playStoreUrl: null,
};
