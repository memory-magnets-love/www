/*
 * Sign-in page: POST /api/auth/links emails a magic link and code. The answer
 * is the same whether or not the email has an account.
 */
document.addEventListener('DOMContentLoaded', () => {
	const form = document.querySelector('[data-signin]');
	const ok = form.querySelector('[data-ok]');
	const error = form.querySelector('[data-error]');

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		const button = form.querySelector('button');
		button.disabled = true;
		MM.show(ok, '');
		MM.show(error, '');

		try {
			const data = await MM.api('POST', '/api/auth/links', { email: form.email.value.trim() });
			MM.show(ok, `${data.message} Open it on your phone.`);
		} catch (e) {
			MM.show(error, e.message);
		}

		button.disabled = false;
	});
});
