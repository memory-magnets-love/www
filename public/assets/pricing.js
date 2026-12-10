/*
 * Pricing page: lists the subscription plans from GET /api/plans and starts
 * Stripe Checkout through POST /api/checkout/subscription.
 */
document.addEventListener('DOMContentLoaded', async () => {
	const list = document.querySelector('[data-plans]');
	const form = document.querySelector('[data-signup]');
	const error = form.querySelector('[data-error]');
	let chosen = null;

	let plans;

	try {
		plans = (await MM.api('GET', '/api/plans')).subscriptions;
	} catch (e) {
		list.innerHTML = '';
		list.append(Object.assign(document.createElement('p'), { className: 'error', textContent: `Plans couldn't load. ${e.message}` }));
		return;
	}

	if (!plans.length) {
		list.innerHTML = '<p class="error">No plans are on sale right now. Please check back soon.</p>';
		return;
	}

	list.innerHTML = '';

	for (const plan of plans) {
		const card = document.createElement('div');
		card.className = 'card plan';
		card.innerHTML = '<h3></h3><div class="price"><span></span> <small>/ month</small></div><p></p><button type="button" class="button">Choose</button>';
		card.querySelector('h3').textContent = plan.name;
		card.querySelector('.price span').textContent = MM.money(plan.amount, plan.currency);
		card.querySelector('small').textContent = `/ ${plan.interval || 'month'}`;
		card.querySelector('p').textContent = MM.households(plan.households);
		card.querySelector('button').addEventListener('click', () => {
			chosen = plan;
			list.querySelectorAll('.plan').forEach((c) => c.classList.toggle('chosen', c === card));
			form.querySelector('[data-plan-name]').textContent = `${plan.name}, ${MM.money(plan.amount, plan.currency)} a ${plan.interval || 'month'}`;
			form.hidden = false;
			MM.show(error, '');
			form.scrollIntoView({ behavior: 'smooth', block: 'center' });
		});
		list.append(card);
	}

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		const button = form.querySelector('button');
		button.disabled = true;
		MM.show(error, '');

		try {
			const email = form.email.value.trim();
			const session = await MM.api('POST', '/api/checkout/subscription', { price: chosen.id, ...(email ? { email } : {}) });
			location.assign(session.url);
		} catch (e) {
			MM.show(error, e.message);
			button.disabled = false;
		}
	});
});
