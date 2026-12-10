/*
 * Tiny client for the memorymagnets.love API. Every call either returns the
 * parsed JSON or throws an Error whose message is fit to show a person.
 */
window.MM.api = async function (method, path, body) {
	let response;

	try {
		response = await fetch(window.MM.apiBase + path, {
			method,
			headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
			body: body ? JSON.stringify(body) : undefined,
		});
	} catch (e) {
		throw new Error("We couldn't reach our server. Check your connection and try again.");
	}

	const data = await response.json().catch(() => null);

	if (response.ok) {
		return data;
	}

	if (response.status === 422 && data && data.errors) {
		throw new Error(Object.values(data.errors).flat().join(' '));
	}

	if (response.status === 429) {
		throw new Error('Too many tries. Please wait a minute and try again.');
	}

	throw new Error((data && data.message) || `Something went wrong (error ${response.status}). Please try again or email hello@memorymagnets.love.`);
};

window.MM.money = function (amount, currency) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency.toUpperCase(),
		minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
	}).format(amount / 100);
};

window.MM.households = function (n) {
	return n === 1 ? '1 household' : `Up to ${n} households`;
};

window.MM.show = function (el, message) {
	el.textContent = message;
	el.hidden = !message;
};
