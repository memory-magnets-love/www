/*
 * Points the App Store and Google Play buttons at the listings in config.js,
 * or marks them "coming soon" while a listing doesn't exist yet.
 */
document.addEventListener('DOMContentLoaded', () => {
	const urls = { ios: MM.appStoreUrl, android: MM.playStoreUrl };

	document.querySelectorAll('[data-store]').forEach((a) => {
		const url = urls[a.dataset.store];

		if (url) {
			a.href = url;
		} else {
			a.removeAttribute('href');
			a.classList.add('soon');
			a.textContent += ' (coming soon)';
		}
	});
});
