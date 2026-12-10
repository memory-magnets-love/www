/*
 * Gift landing page: the gift email links here with ?code=…; show the code
 * big so it's easy to type into the app. Redemption itself happens in the app.
 */
document.addEventListener('DOMContentLoaded', () => {
	const code = new URLSearchParams(location.search).get('code');

	if (code) {
		document.querySelector('[data-code]').textContent = code;
		document.querySelector('[data-code-box]').hidden = false;
	}
});
