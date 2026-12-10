/*
 * Gift page: picks a gift Price (households x months) from GET /api/plans and
 * starts Stripe Checkout through POST /api/checkout/gift.
 */
document.addEventListener('DOMContentLoaded', async () => {
	const form = document.querySelector('[data-gift]');
	const loading = form.querySelector('[data-loading]');
	const fields = form.querySelector('[data-fields]');
	const total = form.querySelector('[data-total]');
	const error = form.querySelector('[data-error]');

	let gifts;

	try {
		gifts = (await MM.api('GET', '/api/plans')).gifts;
	} catch (e) {
		loading.className = 'error';
		loading.textContent = `Gift options couldn't load. ${e.message}`;
		return;
	}

	if (!gifts.length) {
		loading.className = 'error';
		loading.textContent = 'Gifts are not on sale right now. Please check back soon.';
		return;
	}

	const unique = (key) => [...new Set(gifts.map((g) => g[key]))].sort((a, b) => a - b);

	for (const n of unique('households')) {
		form.households.append(new Option(MM.households(n), n));
	}

	const selected = () => gifts.find((g) => g.households === Number(form.households.value) && g.months === Number(form.months.value));

	const refreshMonths = () => {
		const keep = form.months.value;
		form.months.innerHTML = '';

		for (const g of gifts.filter((g) => g.households === Number(form.households.value)).sort((a, b) => a.months - b.months)) {
			form.months.append(new Option(`${g.months} months`, g.months));
		}

		if ([...form.months.options].some((o) => o.value === keep)) {
			form.months.value = keep;
		}
	};

	const refreshTotal = () => {
		const g = selected();
		total.textContent = g ? `${MM.money(g.amount, g.currency)}, paid once. ${g.name}.` : '';
	};

	form.households.addEventListener('change', () => { refreshMonths(); refreshTotal(); });
	form.months.addEventListener('change', refreshTotal);
	refreshMonths();
	refreshTotal();

	form.send_on.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

	loading.hidden = true;
	fields.hidden = false;

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		const button = form.querySelector('button');
		button.disabled = true;
		MM.show(error, '');

		try {
			const body = { price: selected().id, recipient_email: form.recipient_email.value.trim() };
			if (form.note.value.trim()) body.note = form.note.value.trim();
			if (form.send_on.value) body.send_on = form.send_on.value;

			const session = await MM.api('POST', '/api/checkout/gift', body);
			location.assign(session.url);
		} catch (e) {
			MM.show(error, e.message);
			button.disabled = false;
		}
	});
});
